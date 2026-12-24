'use strict';
const Joypad=(()=>{
  let index=null,last=[],dir='',repeat=0,mode='',cursor=null,focusKey='',blocked=false,center=false;
  let state={},device='',noticeTimer,unavailable=!navigator.getGamepads;
  const status=()=>unavailable?'Joypad non disponibile in questo browser':device?'Connesso · '+device:'Collega un joypad USB o Bluetooth e premi un tasto.';
  function notice(message){
    const box=document.createElement('div');
    document.querySelector('.padToast')?.remove();
    box.className='padToast';box.role='status';box.textContent=message;
    (modal.open?modal:document.body).append(box);
    clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>box.remove(),3200)
  }
  function sync(){
    const el=document.getElementById('padStatus');
    if(el)el.textContent=status();
    document.body.classList.toggle('hasJoy',index!==null)
  }
  function reset(){
    state={};blocked=true;center=true;dir='';cursor?.classList.remove('padFocus');cursor=null;focusKey=''
  }
  function lost(){
    reset();index=null;device='';last=[];sync();
    if(Match.running())Match.action('pause');
    notice('Joypad scollegato · Ricollegalo o usa i comandi sul dispositivo')
  }
  function decode(p){
    const b=Array.from(p.buttons,v=>!!v.pressed||v.value>.48);
    const dx=+!!b[15]-!!b[14],dy=+!!b[13]-!!b[12];
    let x=p.axes[0]||0,y=p.axes[1]||0;
    const r=Math.hypot(x,y),scale=r>.2?Math.min(1,(r-.2)/.8)/r:0;
    x*=scale;y*=scale;
    if(dx||dy){x=dx;y=dy}
    return {b,x,y}
  }
  function menu(x,y,ok,back,now){
    const root=modal.open?modal:home;
    if(back){
      if(modal.open){
        const cancel=modal.querySelector('[data-act="pausemenu"],[data-act="close"]');
        if(cancel)cancel.click();else if(Match.paused())Match.resume();
      }else if(!home.querySelector('[data-act="launch"]'))nav('play');
      return
    }
    const next=Math.max(Math.abs(x),Math.abs(y))<.42?'':Math.abs(x)>Math.abs(y)?(x>0?'R':'L'):(y>0?'D':'U');
    const move=next&&(next!==dir||now>=repeat);
    if(move)repeat=now+(next===dir?135:390);
    dir=next;
    if(cursor?.isConnected&&root.contains(cursor)&&!move&&!ok)return;
    const list=Array.from(root.querySelectorAll('button:enabled,select:enabled,input[type=checkbox]:enabled,summary')).filter(el=>el.getClientRects().length);
    if(!list.length)return;
    let item=list.find(el=>el===cursor)||list.find(el=>focusKey&&el.dataset.act===focusKey)||
      list.find(el=>['launch','resume','kick:1'].includes(el.dataset.act))||list[0];
    const select=item.tagName==='SELECT';
    if(move){
      const step=next==='R'||next==='D'?1:-1;
      if(select&&(next==='L'||next==='R')){
        const options=Array.from(item.options).filter(o=>!o.disabled);
        if(options.length){
          item.selectedIndex=options[(options.indexOf(item.selectedOptions[0])+step+options.length)%options.length].index;
          item.dispatchEvent(new Event('change',{bubbles:true}))
        }
      }else item=list[(list.indexOf(item)+step+list.length)%list.length]
    }
    if(item!==cursor){
      cursor?.classList.remove('padFocus');cursor=item;focusKey=item.dataset.act||'';
      item.classList.add('padFocus');item.focus({preventScroll:true});item.scrollIntoView({block:'nearest',inline:'nearest'})
    }
    if(ok&&item.tagName!=='SELECT')item.click()
  }
  function poll(now){
    if(document.hidden||unavailable)return;
    let pads;
    try{pads=Array.from(navigator.getGamepads()).filter(p=>p&&p.connected!==false)}
    catch{unavailable=true;if(index!==null)lost();sync();return}
    let pad=pads.find(p=>p.index===index);
    if(!pad&&index!==null){lost();return}
    if(!pad){
      pad=pads.find(p=>p.buttons.some(b=>b.pressed))||pads[0];
      if(!pad)return;
      index=pad.index;device=/dualshock|dualsense|playstation|054c|wireless controller/i.test(pad.id)?'PlayStation':/xbox|xinput/i.test(pad.id)?'Xbox':'Joypad '+(pad.mapping==='standard'?'standard':'generico');
      reset();sync();notice(device+' collegato · A / ✕ conferma · B / ○ indietro')
    }
    const {x,y,b}=decode(pad),hit=i=>b[i]&&!prev[i],prev=last;
    last=b;
    const current=Match.running()?'game':modal.open?'dialog':'home';
    if(current!==mode){mode=current;reset()}
    if(blocked){
      if(b[0]||b[1]||b[2]||b[9])return;
      blocked=false
    }
    if(hit(9)&&(current==='game'||Match.paused())){
      if(Match.paused())Match.resume();else Match.action('pause');
      reset();return
    }
    if(current==='game'){
      state={x,y,shoot:!!b[0],pass:!!b[2]||!!b[4],dash:!!b[7]||!!b[5]};
    }else{
      if(Math.max(Math.abs(x),Math.abs(y))<.42)center=false;
      state={};menu(center?0:x,center?0:y,hit(0),hit(1),now)
    }
  }
  function frame(t){requestAnimationFrame(frame);poll(t)}
  window.addEventListener('gamepaddisconnected',e=>{if(index===e.gamepad.index)lost()});
  window.addEventListener('blur',()=>{reset();if(index!==null&&Match.running())Match.action('pause')});
  document.addEventListener('visibilitychange',reset);
  requestAnimationFrame(frame);
  return {read:()=>state,status,reset}
})();
