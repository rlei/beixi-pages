'use strict';
// An isolated establishing shot. The port and the shops are the same parcels
// as in year zero. No save operations, random draws or map-clock writes.
window.BeixiDawn=(()=>{
 const gate=document.getElementById('dawn'),enter=document.getElementById('enterDawn');
 const sheet=gate.querySelector('canvas'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let raf=0,end=0,paint=null,seconds=0,previous=null,shown=false;
 const direct=()=>/^#(?:replay|letter)=/.test(location.hash);
 function stop(){
  cancelAnimationFrame(raf);raf=0;previous=null
 }
 function finish(){
  clearTimeout(end);stop();paint=null;shown=false;
  if(gate.open)gate.close();
  sheet.width=sheet.height=1;
  gate.classList.remove('depart')
 }
 function leave(instant=false){
  if(!shown)return;
  if(instant||reduce.matches){finish();return}
  if(gate.classList.contains('depart'))return;
  stop();gate.classList.add('depart');end=setTimeout(finish,570)
 }
 function tick(stamp){
  if(!shown||document.hidden||reduce.matches||!paint||gate.classList.contains('depart'))return;
  const dt=previous===null?0:(stamp-previous)/1000;
  if(previous===null||dt>=.075){
   seconds+=Math.min(.4,dt);previous=stamp;paint(seconds)
  }
  raf=requestAnimationFrame(tick)
 }
 function resume(){
  stop();
  if(!shown||!paint||gate.classList.contains('depart')||document.hidden)return;
  if(reduce.matches){seconds=Math.max(6,seconds);paint(seconds)}
  else raf=requestAnimationFrame(tick)
 }
 function open(revisit=false){
  if(shown||(!revisit&&direct())||!gate.showModal)return;
  try{
   const town=Lives27.make([])[0],frame=Bay27.build(town,true,true);
   const ctx=sheet.getContext('2d',{alpha:false});
   sheet.width=Bay27.W;sheet.height=Bay27.H;
   const pixels=ctx.createImageData(sheet.width,sheet.height),buf=new Uint32Array(pixels.data.buffer);
   paint=t=>{
    // A slowly advancing clock at first light, independent of the annual reels.
    frame(buf,t,342+12*(1-Math.exp(-t/8))+t/60);
    ctx.putImageData(pixels,0,0)
   };
   seconds=reduce.matches?6:0;paint(seconds);
   enter.textContent=revisit?'回到游戏':'亲自决策';
   shown=true;gate.showModal();resume()
  }catch(e){finish();console.warn('Opening scene unavailable',e)}
 }
 gate.addEventListener('click',()=>leave());
 gate.addEventListener('cancel',e=>{e.preventDefault();leave()});
 gate.addEventListener('close',()=>{if(shown&&!gate.open)finish()});
 gate.addEventListener('keydown',e=>{if(e.target.id==='northExamples')return;if(e.key==='Enter'||e.key===' '){e.preventDefault();leave()}});
 document.addEventListener('visibilitychange',resume);
 reduce.addEventListener?.('change',resume);
 window.addEventListener('hashchange',()=>{if(direct())leave(true)});
 window.addEventListener('pagehide',stop);
 window.addEventListener('pageshow',resume);
 return {open,dismiss:finish}
})();
