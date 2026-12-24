(()=>{
const film=document.querySelector('#film'),stage=document.querySelector('#stage'),frames=document.querySelector('#frames');
const shots=[...film.querySelectorAll('.shot')],play=film.querySelector('#play'),seek=film.querySelector('input'),timer=film.querySelector('output');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cuts=[0,4.1,9.3,12.8,16.5,20.6,25.7,30];
let t=reduced.matches?30:0, paused=reduced.matches, active=-1,visible=false,raf=0,last=0,lastDraw=-100,hide,draw;
film.hidden=false;
try{draw=glassLight(document.querySelector('#lens'))}catch(e){console.warn(e)}
function load(){
 film.querySelectorAll('[data-src]').forEach(v=>{
  v.addEventListener('error',()=>{v.style.visibility='hidden';v.closest('.shot').classList.add('unavailable')},{once:true});
  if(v.tagName==='VIDEO'){v.preload='auto';v.poster=v.dataset.poster}
  v.src=v.dataset.src;v.removeAttribute('data-src');
 });
}
if(!paused)load();
function reveal(){
 stage.classList.add('show');clearTimeout(hide);
 hide=setTimeout(()=>stage.classList.remove('show'),2400);
}
function layout(){
 const r=film.getBoundingClientRect(),h=stage.offsetHeight;
 const progress=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-h)));
 const mix=progress*progress*(3-2*progress);
 frames.style.setProperty('--lift',reduced.matches?'0px':(-progress*h*.49)+'px');
 stage.style.opacity=reduced.matches?'1':1-mix;
 document.body.style.setProperty('--reveal',reduced.matches?1:mix);
 stage.inert=r.bottom<=0||(!reduced.matches&&progress>=1);
 const next=!document.hidden&&(reduced.matches?r.bottom>h*.5:r.bottom>h*1.08)&&r.top<h*.5&&!stage.inert;
 if(next!==visible){visible=next;sync()}
}
function paint(force=false){
 const i=cuts.slice(1).findIndex((x,j)=>t<x||j===6),local=t-cuts[i],duration=cuts[i+1]-cuts[i];
 const changed=i!==active;
 if(changed){
  if(active>=0){shots[active].style.opacity=0;shots[active].querySelector('video')?.pause()}
  active=i;
 }
 const shot=shots[i],v=shot.querySelector('video');
 if(v&&v.readyState>=1){
   const speed=Math.max(.25,v.duration/duration);
   if(changed||force||Math.abs(v.currentTime-local*speed)>.2)v.currentTime=Math.min(v.duration-.01,local*speed);
   v.playbackRate=speed;
   if(!visible||paused)v.pause();
   else if(v.paused&&!v.ended&&!v.dataset.blocked)v.play().catch(e=>{if(e.name==='NotAllowedError')v.dataset.blocked='1'});
 }
 if(draw&&(i===0||i===2||i===6||changed||force))draw(t,i);
 shot.style.opacity=1;
 const words=shot.querySelector('.words');
 const fade=Math.min(1,i===0?1:local/.52,i===6?1:(duration-local)/.34);
 words.style.opacity=fade;words.style.transform='translateY('+((1-fade)*13)+'px)';
 const img=shot.querySelector('img');
 if(img)img.style.transform='scale('+(1.095-.085*local/duration)+')';
 seek.value=t;timer.textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:30';
 play.textContent=t>=30?'Replay':paused?'Play':'Pause';
}
function tick(now){
 t=Math.min(30,t+Math.max(0,now-last)/1000);last=now;
 if(now-lastDraw>32||t===30){paint();lastDraw=now}
 if(t<30)raf=requestAnimationFrame(tick);
}
function sync(){
 cancelAnimationFrame(raf);
 film.classList.toggle('static',paused&&reduced.matches);
 paint(true);last=performance.now();lastDraw=-100;
 if(visible&&!paused&&t<30)raf=requestAnimationFrame(tick);
}
play.onclick=()=>{load();if(t===30){t=0;paused=false}else paused=!paused;sync();reveal()};
seek.oninput=()=>{load();t=+seek.value;sync();reveal()};
film.querySelector('#skip').onclick=()=>{paused=true;sync()};
stage.addEventListener('pointermove',reveal);
stage.addEventListener('pointerdown',reveal);
stage.addEventListener('click',e=>{if(!e.target.closest('button,input,a'))reveal()});
stage.addEventListener('focusin',reveal);
stage.addEventListener('pointerup',e=>{if(e.target.matches('button,input'))e.target.blur()});
reduced.onchange=()=>{if(reduced.matches){t=30;paused=true}layout();sync()};
addEventListener('scroll',layout,{passive:true});
addEventListener('resize',()=>{layout();paint(true)});
document.addEventListener('visibilitychange',layout);
layout();sync();
})();
