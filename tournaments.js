(() => {
  'use strict';
  const modes = ['league', 'cup', 'continental', 'clubworld', 'nations', 'world'];
  const club = id => window.CLUBS[id];
  const teams = kind => window.CLUBS.filter(t => t.kind === kind);
  const isNational = mode => mode === 'nations' || mode === 'world';
  const regions = ['EU', 'SA', 'NA', 'AF', 'AS', 'OC'];
  const regionName = code => window.REGIONS?.[code] || code;
  const hasTeam = (m, id) => m.a === id || m.b === id;
  const wonBy = Season.winner;
  const validTypes = ['goal', 'long', 'td'];
  const validRule = rules => ['hybrid', 'football', 'calcio'].includes(rules);
  const points = (rules, type) => window.POINTS[rules][type];
  const seconds = duration => Number.isFinite(duration) && duration > 0 ? Math.ceil(duration) : 120;
  const title = ['A','B','C','D','E','F'];
  const game = (a, b, tableIndex = null) => ({ a, b, tableIndex, goals: null, score: null });
  const round = (name, stage) => ({ name, stage, knockout: stage === 'knockout', matches: [], byes: [] });
  let serial = 0;
  const uniqueId = () => Date.now().toString(36) + '-' + (++serial) + '-' + Math.random().toString(36).slice(2, 8);

  // The factory only changes its JSON argument. Only the default instance below
  // knows about browser storage, so multiple careers may run independently.
  function makeTour(data = {}, onChange, opts = {}) {
    data.active ||= {};
    data.slots ||= {};
    data.quick ??= null;
    data.history ||= [];
    let persistent = true;

    const division=id=>opts.calendar?.divisions?.[id]||club(id)?.tier||'A';
    function scope(mode, id) {
      const t = club(id);
      if (!t || !modes.includes(mode) || (isNational(mode) ? t.kind !== 'nation' : t.kind !== 'club')) return null;
      if(mode==='league')return t.country+(division(id)==='B'?' · B':'');
      if(mode==='cup')return t.country;
      if(mode==='nations')return Season.zone(id);if(mode==='continental')return t.region;
      return 'world';
    }
    function inSlot(mode, id) {
      const scopeKey = scope(mode, id);
      return scopeKey && data.slots[mode]?.[scopeKey] || null;
    }
    function get(mode) {
      if (mode === 'quick') return data.quick;
      if (!modes.includes(mode)) return null;
      return data.slots[mode]?.[data.active[mode]] || null;
    }
    function saved(mode) {
      if (mode === 'quick') return data.quick ? [data.quick] : [];
      if (!modes.includes(mode)) return [];
      return Object.values(data.slots[mode] || {});
    }
    function select(mode, id) {
      const target = inSlot(mode, id);
      if (!target) return null;
      data.active[mode] = target.scope;
      save();
      return target;
    }
    function put(s) {
      (data.slots[s.mode] ||= {})[s.scope] = s;
      data.active[s.mode] = s.scope;
    }
    function canReuse(mode, id, rules = 'hybrid') {
      const league = inSlot('league', id);
      return (mode === 'continental' || mode === 'clubworld') &&
        !!league?.done && league.club === id && league.rules === rules &&
        division(id)==='A'&&league.order.length===teams('club').filter(t=>t.country===club(id).country&&division(t.id)==='A').length;
    }

    function save() {
      try { persistent = onChange?.(data) !== false; }
      catch (error) {
        persistent = false;
        if (opts.onError) opts.onError(error);
        else console.warn('Salvataggio del torneo non riuscito', error);
      }
    }

    function draw(ids) {
      const order = ids.slice();
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      return order;
    }
    function makeTable(name, ids, stage, qualify = 0, extra = 0) {
      return { name, ids, stage, qualify, extra, qualified: [], complete: false };
    }
    function pairs(ids) {
      const matches = [];
      for (let i = 0; i < ids.length; i += 2) matches.push(game(ids[i], ids[i + 1]));
      return matches;
    }
    // The rotating wheel gives equal home and away schedules over two legs.
    function schedule(ids, legs, index) {
      const wheel = ids.slice(), rounds = [];
      if (wheel.length % 2) wheel.push(null);
      const n = wheel.length;
      for (let r = 0; r < n - 1; r++) {
        const matches = [];
        for (let i = 0; i < n / 2; i++) {
          const a = wheel[i], b = wheel[n - 1 - i];
          if (a !== null && b !== null) matches.push((i || r) % 2 ? game(b, a, index) : game(a, b, index));
        }
        rounds.push(matches);
        wheel.splice(1, 0, wheel.pop());
      }
      if (legs === 2) rounds.push(...rounds.map(ms => ms.map(m => game(m.b, m.a, index))));
      return rounds;
    }
    function poolRounds(s, stage, count) {
      const prefix = stage === 'qualifier' ? 'Qualificazioni · ' : stage === 'groups' ? 'Gironi · ' : '';
      for (let i = 1; i <= count; i++) s.rounds.push(round(prefix + i + 'ª giornata', stage));
    }
    function knockouts(s, size) {
      const names = { 32:'Sedicesimi',16: 'Ottavi di finale', 8: 'Quarti di finale', 4: 'Semifinali', 2: 'Finale' };
      for (; size >= 2; size /= 2) s.rounds.push(round(names[size], 'knockout'));
    }
    function appendTables(s, tables, imports = null, legs = 1) {
      const stage = tables[0].stage, rounds = s.rounds.filter(r => r.stage === stage);
      if (stage === 'groups') s.groups = tables.map(t => t.ids);
      for (const t of tables) {
        const index = s.tables.push(t) - 1;
        const copy = imports?.get(t.name);
        if (copy) t.source = copy.source;
        const fixtures = copy
          ? copy.rounds.map(matches => matches.map(m => ({
            ...m, score: m.score.slice(), goals: m.goals.map(g => ({ ...g })), tableIndex: index
          })))
          : schedule(t.ids, stage === 'league' ? s.variant : legs, index);
        fixtures.forEach((matches, i) => {
          rounds[i].matches.push(...matches);
          for (const id of t.ids)
            if (!matches.some(m => hasTeam(m, id))) rounds[i].byes.push(id);
        });
      }
    }
    // Extend only live qualifying pools. The return fixtures mirror their actual
    // first legs, including those imported from a completed domestic league.
    function worldFormat(s){
      if(!['world','clubworld'].includes(s.mode)||s.worldLegs===2||s.done)return;
      const qs=s.rounds.filter(r=>r.stage==='qualifier');
      if(!qs.length||s.rounds[s.round]?.stage!=='qualifier')return;
      const pool=s.tables.filter(t=>t.stage==='qualifier');
      // Earlier editions started with 48 nations and went directly to the last 16.
      if(s.mode==='world'&&pool.length===12){
        const known=new Set(pool.flatMap(t=>t.ids));
        const missing=teams('nation').filter(t=>t.id<274&&!known.has(t.id)).sort((a,b)=>a.region.localeCompare(b.region));
        for(let i=0;i<missing.length;i+=4){
          const ids=missing.slice(i,i+4).map(t=>t.id);
          const t=makeTable('Gruppo '+(pool.length+1),ids,'qualifier',1,8);
          pool.push(t);s.order.push(...ids);appendTables(s,[t]);
        }
        for(const t of pool){t.qualify=1;t.extra=8}
        for(const r of qs.slice(0,s.round))for(const m of r.matches)if(!m.score)simulate(m,false,120,s.rules);
        if(!s.rounds.some(r=>r.stage==='groups')){
          s.rounds.length=qs.length;poolRounds(s,'groups',3);knockouts(s,16)
        }
      }
      const count=Math.max(...pool.map(t=>(t.ids.length-1)*2));
      if(!Number.isInteger(count)||count<=0)return;
      const extra=Array.from({length:Math.max(0,count-qs.length)},()=>round('','qualifier'));
      s.rounds.splice(qs.length,0,...extra);qs.push(...extra);
      pool.forEach(t=>{
        const ix=s.tables.indexOf(t),half=t.ids.length-1;
        const played=qs.flatMap(r=>r.matches.filter(m=>m.tableIndex===ix));
        if(t.source)t.copiedRounds=played.length/(t.ids.length/2);
        if(played.length!==t.ids.length*half/2)return;
        for(let j=0;j<half;j++){
          const back=qs[j+half];
          back.byes=back.byes.filter(id=>!t.ids.includes(id));
          for(const m of qs[j].matches)if(m.tableIndex===ix)back.matches.push(game(m.b,m.a,ix));
        }
      });
      qs.forEach((r,i)=>{
        r.name='Qualificazioni · '+(i+1)+'ª giornata';
        if(s.mode==='world')r.name='Qualificazioni · '+(i<3?'Andata':'Ritorno')+' · '+(i+1)+'/6';
      });
      let groupDay=0;
      for(const r of s.rounds){
        if(r.stage==='groups')r.name='Fase finale · Gironi · '+(++groupDay)+'/3';
        if(r.knockout)r.name='Fase finale · '+r.name;
      }
      s.worldLegs=2
    }
    function groupTables(groups, qualify = 2, extra = 0) {
      return groups.map((ids, i) => makeTable('Girone ' + title[i], ids, 'groups', qualify, extra));
    }

    function rowsOf(s, index) {
      const t = s.tables[index];
      if (!t) return [];
      const rows = new Map(t.ids.map(id => [id, { id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }]));
      for (const r of s.rounds) {
        if (r.stage !== t.stage) continue;
        for (const m of r.matches) {
          if (m.tableIndex !== index || !m.score) continue;
          const a = rows.get(m.a), b = rows.get(m.b);
          const [x, y] = m.score;
          a.p++; b.p++;
          a.gf += x; a.ga += y; b.gf += y; b.ga += x;
          if (x === y) { a.d++; b.d++; a.pts++; b.pts++; }
          else {
            const [win, lose] = x > y ? [a, b] : [b, a];
            win.pts += 3; win.w++; lose.l++;
          }
        }
      }
      // Final tie break is the initial draw order.
      return [...rows.values()].sort((a, b) => b.pts - a.pts ||
        (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || b.w - a.w);
    }
    function tableRows(mode, index = 0) {
      const s = get(mode);
      return s?.tables ? rowsOf(s, Number(index)) : [];
    }
    function standings(mode, subset) {
      const s = get(mode);
      if (!s?.tables?.length) return [];
      const index = subset ? s.tables.findIndex(t => t.ids.length === subset.length &&
        t.ids.every(id => subset.includes(id))) : s.tables.findIndex(t => t.ids.includes(s.club));
      return rowsOf(s, Math.max(0, index));
    }
    // Rank teams from different-sized pools by per-game values without rounding.
    function compareRates(a, b) {
      return b.pts * a.p - a.pts * b.p ||
        (b.gf - b.ga) * a.p - (a.gf - a.ga) * b.p ||
        b.gf * a.p - a.gf * b.p || b.w * a.p - a.w * b.p;
    }
    function qualify(s, stage) {
      const pools = s.tables.filter(t => t.stage === stage);
      const rows = pools.map(t => rowsOf(s, s.tables.indexOf(t)));
      const extras = pools[0].extra;
      const wildcards = extras ? rows.map((r, i) => r[pools[i].qualify]).sort(compareRates).slice(0, extras) : [];
      for (let i = 0; i < pools.length; i++) {
        const t = pools[i];
        t.qualified = rows[i].filter((r, j) => j < t.qualify || wildcards.includes(r)).map(r => r.id);
        t.complete = true;
      }
      return pools;
    }
    // Keep the strongest half of the field apart. Within the same rank,
    // compare rates before drawing opponents. Never pair pool-mates again.
    function seedBracket(s, pools) {
      if (pools.length === 1) return pools[0].qualified;
      const all = pools.flatMap(t => {
        const rows = rowsOf(s, s.tables.indexOf(t));
        return t.qualified.map((id, rank) => ({ id, rank, t, row: rows[rank] }));
      });
      all.sort((a, b) => a.rank - b.rank || compareRates(a.row, b.row));
      const seeds = all.slice(0, all.length / 2);
      if (seeds.length >= 4) [seeds[1], seeds[seeds.length / 2]] = [seeds[seeds.length / 2], seeds[1]];
      function allocate(i, rest) {
        if (!rest.length) return [];
        for (let j = 0; j < rest.length; j++) {
          if (seeds[i].t === rest[j].t) continue;
          const tail = allocate(i + 1, rest.filter((_, n) => n !== j));
          if (tail) return [seeds[i].id, rest[j].id, ...tail];
        }
        return null;
      }
      return allocate(0, draw(all.slice(all.length / 2)));
    }

    // Draw champions first, then fill open slots with runners-up. Spread
    // qualifiers from one country or one qualifying pool over different groups.
    function seedFinalGroups(s, pools) {
      const finals = pools.reduce((n, t) => n + t.qualified.length, 0);
      const count = finals === 10 ? 2 : finals / 4; // ten for legacy European cups
      const groups = Array.from({length: count}, () => []);
      const sources = draw(pools);
      const winners = sources.map(t => t.qualified[0]);
      const seconds = draw(sources.filter(t => t.qualified.length > 1));
      winners.forEach((id, i) => groups[i % count].push(id));
      seconds.forEach((t, i) => {
        const group = groups[(winners.length + i) % count], [first, second] = t.qualified;
        if (count > 1 && group.includes(first)) {
          // Swap only champions, and only if their own runner-up is absent.
          const other = groups.find(g => g !== group && g.some(id =>
            winners.includes(id) && !group.includes(sources[winners.indexOf(id)].qualified[1])));
          const j = other.findIndex(id => winners.includes(id) &&
            !group.includes(sources[winners.indexOf(id)].qualified[1]));
          const k = group.indexOf(first);
          [other[j], group[k]] = [group[k], other[j]];
        }
        group.push(second);
      });
      appendTables(s, groupTables(groups.map(draw), 2, count === 6 ? 4 : count === 3 ? 2 : 0));
    }

    function importQualifiers(s, league) {
      const imports = new Map();
      if (!league) return imports;
      const home = club(league.club).country;
      imports.set(home, { ids: league.order, source: league.uid, rounds: league.rounds.filter(r=>r.stage==='league').map(r => r.matches) });
      // The two cups within one career must refer to the same national leagues.
      const other = inSlot(s.mode === 'continental' ? 'clubworld' : 'continental', s.club);
      if (!other || other.rules !== s.rules || !other.tables.some(t => t.source === league.uid)) return imports;
      other.tables.forEach((t, i) => {
        if (!t.complete || t.stage !== 'qualifier' || t.name === home) return;
        const rounds = other.rounds.filter(r => r.stage === 'qualifier')
          .map(r => r.matches.filter(m => m.tableIndex === i)).filter(ms => ms.length);
        imports.set(t.name, { ids: t.ids, rounds:rounds.slice(0,(t.ids.length-1)*league.variant), source: t.source || other.uid + ':' + t.name });
      });
      return imports;
    }

    const roundsV6=Season.build({round,game,draw,makeTable,appendTables,qualify,rowsOf,compareRates});
    function start(mode, id, variant = 1, rules = 'hybrid', reuse = false, duration = 120) {
      const area = scope(mode, id);
      variant = Number(variant);
      if (!area || ![1,2].includes(variant) || !validRule(rules))
        throw new RangeError('Competizione, squadra o regolamento non validi');
      const order = draw(teams(club(id).kind).filter(t => scope(mode,t.id)===area&&(mode!=='clubworld'||division(t.id)==='A')).map(t => t.id));
      if (mode !== 'league' && (mode !== 'cup' || order.length !== 8)) variant = 1;
      const s = {
        mode, club: id, scope: area, variant, rules, order, tier:division(id), groups: null, rounds: [],
        tables: [], round: 0, lastHumanRound: null, done: false, winner: null,
        reused: !!reuse && canReuse(mode, id, rules), uid: uniqueId(), format: 3
      };
      if(['world','nations','league','continental'].includes(mode)||mode==='clubworld'&&opts.calendar?.world){
        let cfg=opts.calendar;
        if(!cfg){
          data.ratings??=CLUBS.map(t=>1500+(t.id*79)%121);
          const old=inSlot(mode,id),key=mode==='world'?'world':Season.zone(id);
          cfg={elo:data.ratings.slice(),holders:{[key]:old?.done?old.winner:null},hosts:{[key]:old?.host}};
          if(mode==='continental'){
            const l=s.reused?inSlot('league',id):null,cup=inSlot('cup',id),home=club(id).country;
            const ranked=draw(teams('club').filter(t=>t.country===home&&division(t.id)==='A').map(t=>t.id).filter(i=>i!==id));
            cfg.entries=Season.tickets(cfg.elo,{[home]:{first:l?.winner??(division(id)==='A'?id:ranked[0]),second:l?.runner??ranked.find(t=>t!==(l?.winner??ranked[0])),cup:cup?.done?cup.winner:division(id)==='B'?id:ranked[2]}});
          }
        }
        roundsV6.start(s,cfg)
      } else if (mode === 'cup' && variant === 1) {
        const size = 2 ** Math.floor(Math.log2(order.length));
        const prelim = order.length !== size;
        if (prelim) s.rounds.push(round('Turno preliminare', 'knockout'));
        knockouts(s, size);
        const n = prelim ? size * 2 - order.length : 0;
        s.rounds[0].byes = order.slice(0, n);
        s.rounds[0].matches = pairs(order.slice(n));
      } else if (mode === 'cup' || mode === 'nations') {
        const groups = [];
        for (let i = 0; i < order.length; i += 4) groups.push(order.slice(i, i + 4));
        const direct = groups.length === 5 ? 1 : 2;
        const extra = groups.length === 5 ? 3 : groups.length === 3 ? 2 : 0;
        poolRounds(s, 'groups', 3);
        appendTables(s, groupTables(groups, direct, extra));
        knockouts(s, direct * groups.length + extra);
      } else {
        const league = s.reused ? inSlot('league', id) : null;
        const legs = league?.variant || 1;
        const imports = importQualifiers(s, league);
        const countries = draw([...new Set(order.map(n => club(n).country))]);
        const pools = countries.map(country => {
          const ids = imports.get(country)?.ids.slice() || order.filter(n => club(n).country === country);
          return makeTable(country, ids, 'qualifier', 1, 0);
        });
        const rounds = Math.max(...pools.map(t => imports.get(t.name)?.rounds.length || (t.ids.length - 1) * legs));
        poolRounds(s, 'qualifier', rounds);
        appendTables(s, pools, imports, legs);
        if(league)s.lastHumanRound=league.rounds.filter(r=>r.stage==='league').length-1;
        worldFormat(s);
        s.modern=true;s.finalSize=24;s.ratings=data.ratings?.slice()||CLUBS.map(t=>1500+t.id%83);
        s.rounds.at(-1).endPool=true;
      }
      if(!s.modern)worldFormat(s);
      put(s);
      runUntilTurn(s, seconds(duration));
      save();
      return s;
    }
    function next(mode) {
      const s = get(mode);
      if (!s?.rounds || s.done) return null;
      return s.rounds[s.round].matches.find(m => hasTeam(m, s.club) && !m.score) || null;
    }
    function knockout(mode) {
      const s = get(mode);
      const r=s?.rounds?.[s.round],m=next(mode);
      return r?.tag==='return'&&m?{lead:m.a===s.club?m.lead:-m.lead}:!!r?.knockout&&!['away','cross'].includes(r.tag);
    }

    function tally(events) {
      const totals = new Map();
      for (const e of events) {
        const { team, player } = e;
        const id = team + ':' + (e.playerId == null ? player : 'id' + e.playerId);
        if (!totals.has(id)) {
          const row = { team, player, goals: 0, long: 0, td: 0, points: 0 };
          if (e.playerId != null) row.playerId = e.playerId;
          if (e.playerName) row.playerName = e.playerName;
          totals.set(id, row);
        }
        const row = totals.get(id);
        if (e.type) row[e.type === 'goal' ? 'goals' : e.type]++;
        else {
          row.goals += e.goals;
          row.long += e.long;
          row.td += e.td;
        }
        row.points += e.points;
      }
      return [...totals.values()].sort((a, b) => b.points - a.points ||
        b.goals + b.long + b.td - a.goals - a.long - a.td || a.team - b.team || a.player - b.player);
    }
    function scorers(mode = 'all') {
      const events = [];
      if ((mode === 'all' || mode === 'quick') && data.quick) events.push(...data.quick.scorers);
      const seen = new Set();
      const seasons = mode === 'all' ? modes.flatMap(saved) : [get(mode)];
      for (const s of seasons) {
        if (!s?.rounds) continue;
        // A league can appear on three calendars but counts only once overall.
        const keys = s.tables.map(t => t.source || (t.stage === 'qualifier' ? s.uid + ':' + t.name : s.uid));
        for (const [j,r] of s.rounds.entries()) {
          for (const m of r.matches) {
            const t=s.tables[m.tableIndex];
            if (seen.has(keys[m.tableIndex])&&j<(t?.copiedRounds??Infinity)) continue;
            if (m.goals) events.push(...m.goals);
          }
        }
        for (const key of keys) seen.add(key);
      }
      return tally(events);
    }
    function finish(m, goals) {
      m.goals = goals.sort((a, b) => a.time - b.time);
      m.score = [0, 0];
      for (const g of goals) m.score[g.team === m.a ? 0 : 1] += g.points;
    }
    function nameEvent(event, supplied) {
      const info = supplied?.playerId != null && supplied?.playerName
        ? supplied : opts.player?.(event.team, event.player);
      const id = supplied?.playerId ?? info?.playerId;
      const name = supplied?.playerName ?? info?.playerName;
      if (id != null) event.playerId = id;
      if (name) event.playerName = name;
      return event;
    }
    function simulate(m, decisive, duration, rules) {
      if(opts.fixture){
        const {goals,replay,pens}=opts.fixture(m.a,m.b,duration,rules,decisive);
        m.replay=replay;if(pens)m.pens=pens;
        finish(m,goals);return
      }
      const goals = [];
      const diff = (Number(opts.strength?.(m.a)) - Number(opts.strength?.(m.b))) || 0;
      const bias = Math.max(-.48, Math.min(.48, diff / 60));
      function goal(team, time) {
        const chance = Math.random(), p = Math.random();
        const type = chance < .56 ? 'goal' : chance < .78 ? 'long' : 'td';
        goals.push(nameEvent({ team, time, type, points: points(rules, type),
          player: p < .13 ? 1 : p < .36 ? 2 : p < .63 ? 3 : 4 }));
      }
      for (const team of [m.a, m.b]) {
        const rate = (1 + (team === m.a ? bias : -bias)) / 24;
        for (let second = 1; second <= duration; second++)
          if (Math.random() < rate) goal(team, second);
      }
      finish(m, goals);
      if (decisive && m.score[0]+(decisive.lead||0) === m.score[1]) {
        if(Math.random()<.54)goal(Math.random() < (1 + bias) / 2 ? m.a : m.b, duration + 1 + Math.floor(Math.random() * 20));else m.pens=Season.shoot();
        finish(m, goals);
      }
    }
    function advance(s) {
      const last = s.rounds[s.round++];
      if(s.modern)roundsV6.advance(s,last);
      const upcoming=s.rounds[s.round];
      if (!upcoming) {
        s.done = true;
        if(s.modern){if(s.winner==null)throw Error('Titolo mancante')}else if (s.mode === 'league') {
          s.tables[0].complete = true;
          s.winner = rowsOf(s, 0)[0].id;
        } else s.winner = wonBy(last.matches[0]);
        if(data.ratings)for(const r of s.rounds)for(const m of r.matches)Season.update(data.ratings,m);
        const {mode, club, variant, winner, rules, scope} = s;
        data.history.unshift({mode, club, variant, winner, rules, scope, uid:s.uid, date: Date.now(), top: scorers(mode)[0] || null});
        return;
      }
      if(s.modern)return;
      if (last.knockout) {
        const winners = last.matches.map(wonBy);
        // Preliminary winners meet a bye where possible, then pair remaining byes.
        const nextIds = [];
        const count = Math.min(last.byes.length, winners.length);
        for (let i = 0; i < count; i++) nextIds.push(last.byes[i], winners[i]);
        upcoming.matches = pairs(nextIds.concat(last.byes.slice(count), winners.slice(count)));
      } else if (upcoming.stage !== last.stage) {
        const pools = qualify(s, last.stage);
        if (upcoming.knockout) upcoming.matches = pairs(seedBracket(s, pools));
        else seedFinalGroups(s, pools);
      }
    }
    function runUntilTurn(s, duration) {
      // Includes first-round byes, inactive qualifier dates, imported matches and elimination.
      while (!s.done && !next(s.mode)) {
        const r = s.rounds[s.round];
        for (const m of r.matches) if (!m.score) simulate(m, r.tag==="return"?{lead:m.lead}:r.knockout&&!["away","cross"].includes(r.tag), duration, s.rules);
        advance(s);
      }
    }
    function record(mode, a, b, goals, duration = 120, rules = 'hybrid',pens=null) {
      if (a === b || !club(a) || !club(b) || !Array.isArray(goals))
        throw new RangeError('Partita non valida');
      const s = get(mode);
      if (mode !== 'quick') rules = s?.rules;
      if (!validRule(rules)) throw new RangeError('Regolamento non valido');
      const events = goals.map(g => {
        const {team, player, time, type = 'goal'} = g;
        if ((team !== a && team !== b) || !Number.isInteger(player) || player < 0 || player > 4 || !club(team).players[player] || !validTypes.includes(type))
          throw new RangeError('Marcatura non valida');
        return nameEvent({team, player, type, points: points(rules, type), time: Number.isFinite(time) ? Math.max(0, Math.floor(time)) : 0}, g);
      });
      if (mode === 'quick') {
        const q = data.quick ||= { mode, count: 0, scorers: [] };
        q.count++;
        q.rules = rules;
        q.last = { ...game(a, b), rules };
        finish(q.last, events);
        q.scorers = tally(q.scorers.concat(events));
        save();
        return q;
      }
      const fixture = next(mode);
      if (!fixture || !hasTeam(fixture, a) || !hasTeam(fixture, b))
        throw new RangeError('Partita non prevista in questo turno');
      const result = game(fixture.a, fixture.b, fixture.tableIndex);
      finish(result, events);
      if (knockout(mode) && result.score[0]+(fixture.lead||0) === result.score[1])
        result.pens=pens?(a===fixture.a?pens:pens.slice().reverse()):Season.shoot();
      Object.assign(fixture, result);
      s.lastHumanRound = s.round;
      runUntilTurn(s, seconds(duration));
      save();
      return s;
    }
    function simNext(mode, duration = 120) {
      const fixture = next(mode);
      if (!fixture) return null;
      const m = game(fixture.a, fixture.b);
      simulate(m, fixture.lead!=null?{lead:fixture.lead}:knockout(mode), seconds(duration), get(mode).rules);
      return record(mode, m.a, m.b, m.goals, duration, get(mode).rules,m.pens);
    }

    // Keep the original save untouched. Existing regular goals become standard
    // three-point goals under the new rules, preserving every result and ranking.
    function migrate(old) {
      const row = r => ({ ...r, long: 0, td: 0, points: 3 * r.goals });
      function fixture(m, index = null) {
        m.tableIndex = index;
        if (m.goals) finish(m, m.goals.map(g => ({ ...g, type: 'goal', points: 3 })));
      }
      if (Array.isArray(old.history)) data.history = old.history.map(h => ({
        ...h, rules: 'hybrid', scope: scope(h.mode, h.club), top: h.top ? row(h.top) : null
      }));
      if (old.quick?.scorers) {
        data.quick = { ...old.quick, rules: 'hybrid', scorers: old.quick.scorers.map(row) };
        if (data.quick.last) {
          fixture(data.quick.last);
          data.quick.last.rules = 'hybrid';
        }
      }
      for (const mode of ['league', 'cup']) {
        const s = old[mode];
        if (!s?.rounds?.length || !s.order || !scope(mode, s.club)) continue;
        Object.assign(s, { scope: scope(mode, s.club), rules: 'hybrid', uid: uniqueId(), reused: false });
        s.tables = mode === 'league' ? [makeTable(s.scope, s.order, 'league')] : groupTables(s.groups || []);
        for (const r of s.rounds) {
          r.byes = [];
          r.stage = r.knockout ? 'knockout' : mode === 'league' ? 'league' : 'groups';
          for (const m of r.matches) fixture(m, r.knockout ? null : s.tables.findIndex(t => t.ids.includes(m.a)));
        }
        if (mode === 'league') s.tables[0].complete = s.done;
        else if (s.groups && s.round >= 3) qualify(s, 'groups');
        put(s);
      }
      save();
    }

    if (opts.legacy) migrate(opts.legacy);
    for(const k of ['world','clubworld'])for(const s of saved(k)){
      if(!s.modern&&!s.worldLegs&&!s.done&&s.rounds?.[s.round]?.stage==='qualifier'){
        s.legacyOrder=true;worldFormat(s)
      }
    }

    return {
      finishSeason(mode,duration){
        const s=get(mode);
        while(!s.done){
          const m=next(mode);if(m)simulate(m,m.lead!=null?{lead:m.lead}:knockout(mode),duration,s.rules);
          runUntilTurn(s,duration)
        }return s
      },
      start, get, next, record, simNext, compareRates, standings, scorers, knockout, saved, select, tableRows, canReuse,
      uid: mode => get(mode)?.uid, history: () => data.history.slice(), isPersistent: () => persistent
    };
  }

  // Compact event arrays to three UTF-16 code units per event. The fallback
  // array format handles very long overtime and optional names without loss.
  function pack(field, value) {
    if (field !== 'goals' || !Array.isArray(value) || !value.length) return value;
    if (value.some(g => g.playerId != null || g.playerName || g.time > 55000 || g.team >= 3600))
      return value.map(g => [g.team, g.player, g.time, validTypes.indexOf(g.type), g.points, g.playerId, g.playerName]);
    return value.map(g => String.fromCharCode(96 + g.team * 15 + g.player * 3 + validTypes.indexOf(g.type),
      96 + g.time, 96 + g.points)).join('');
  }
  function unpack(field, value) {
    if (field !== 'goals') return value;
    if (typeof value === 'string') {
      const goals = [];
      for (let i = 0; i < value.length; i += 3) {
        const code = value.charCodeAt(i) - 96;
        goals.push({team: Math.floor(code / 15), player: Math.floor(code % 15 / 3), type: validTypes[code % 3],
          time: value.charCodeAt(i + 1) - 96, points: value.charCodeAt(i + 2) - 96});
      }
      return goals;
    }
    if (Array.isArray(value) && Array.isArray(value[0]))
      return value.map(([team, player, time, type, points, playerId, playerName]) => {
        const g = { team, player, time, type: validTypes[type], points };
        if (playerId != null) g.playerId = playerId;
        if (playerName) g.playerName = playerName;
        return g;
      });
    return value;
  }

  window.makeTour = makeTour;
  const key = 'voltball.tour.v3';
  const data = {};
  let legacy = null;
  try {
    const raw = window.localStorage.getItem(key) || window.localStorage.getItem('voltball.tour.v2');
    const loaded = raw && JSON.parse(raw, unpack);
    if (loaded?.active && loaded.slots && Array.isArray(loaded.history)) Object.assign(data, loaded);
    else legacy = JSON.parse(window.localStorage.getItem('voltball.tour.v1') || 'null');
  } catch { /* The same instance can still be played in memory. */ }
  window.Tour = makeTour(data, state => {
    try { window.localStorage.setItem(key, JSON.stringify(state, pack)); return true; }
    catch { return false; }
  }, { legacy });
})();
