'use strict';
window.POINTS = {hybrid:{goal:3,long:5,td:6},calcio:{goal:2,long:4,td:3},football:{goal:3,long:3,td:7}};
const ruleName = {hybrid:'Ibrida',calcio:'Calcio',football:'Football'};
const scoreName = {goal:'Gol',long:'Gol da lontano',td:'Meta'};
const activeRules = k=>k==='career'?Career.state().rules:k==='quick'?prefs.rules:Tour.get(k)?.rules||prefs.rules;
const pointsOf = rules=>POINTS[rules]||POINTS.hybrid;
function pointStrip(rules){
  const pt=pointsOf(rules);
  return '<span class="pointstrip">'+[['goal','Gol'],['long','Da lontano'],['td','Meta']].map(([key,title])=>'<span>'+title+' <b>+'+pt[key]+'</b></span>').join('')+'</span>';
}
function scorePicker(a,rules){
  return '<div class="rulePicker"><h4>Punteggio</h4><div class="optionRow">'+Object.entries(ruleName).map(([k,v])=>action(a+':'+k,v,rules===k?'active':'','aria-pressed="'+(rules===k)+'"')).join('')+'</div>'+pointStrip(rules)+'</div>'
}
function howToScore(rules){
  const p=pointsOf(rules);
  return '<div class="scoreGuide">'+[['goal','Calcia in porta dalla metà campo avversaria.'],['long','Segna con un tiro partito dalla tua metà campo.'],['td','Porta la palla o ricevi un passaggio nelle zone META ai lati della porta avversaria.']].map(([k,desc])=>'<div><b>+'+p[k]+'</b><span><strong>'+scoreName[k]+'</strong>'+desc+'</span></div>').join('')+'</div>';
}
