'use strict';
importScripts('v13-core.js?v=1602','v13-sim.js?v=1602');
let run15;
self.onmessage=({data:{code,id,year,offset,size}})=>{
 if(code){
  run15=BX13.replay(code);
  if(id){
   const next=task13(run15,id,year,x=>self.postMessage(x));
   while(next(4)){}
  }else self.postMessage({ready:true});
 }else task13(run15,0,0,x=>self.postMessage(x),offset,size)(size);
};
