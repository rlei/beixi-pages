'use strict';
// Common draws make differences between replays reproducible. Dates and
// shock types have separate addresses, even if a particular event is skipped.
const runs6=10000, firstDraw6=500000;
function flags6(y){
 const t=y.total,x=y.x,city=healthyCity(x,x.eco.cargo);
 const stable=(y.origin.edition!==7||y.finish[1]>=0)&&x.cash>=3&&x.flow.secure&&y.years.at(-1).pay+x.eco.per>=x.flow.cost;
 const lasting=jointWin(y.origin,y.base)&&city&&stable&&y.finish.every((v,i)=>v>=y.base.rows[i].before);
 return {linUnderwater:y.finish[1]<0,negative:x.cash<0,unstable:t.everWeak>0,stable,city,lasting,
   better:y.finish[1]>y.finish[0],poor:y.finish[1]<4,major:t.major,
   cross:t.extWork>0,refi:!!t.refi,retrain:!!y.trainingEnd,
   trouble:!!t.defaults,call:!!t.guaranteeCall,broken:!!t.insolvent,offer:!!t.offered,sign:!!t.guaranteed,
   tender:t.bidWon,control:x.share>50,renew:x.renew,
   lin:y.children[1].full,shen:y.children[0].full,zhou:y.children[2].full,school:y.school[1].enroll,
   linDown:y.finish[1]<y.startWealth[1],shenDown:y.finish[0]<y.startWealth[0],zhouDown:y.finish[2]<y.startWealth[2]};
}
function makeStudy6(h){
 const projected={s:h.s,log:h.log,projection6:prosperity4(h)};
 return {h:projected,i:0,counts:{},series:Array.from({length:20},()=>[]),wealth:[[],[],[]],points:[],examples:{}};
}
function batch6(run,size){
 const end=Math.min(runs6,run.i+size);
 for(;run.i<end;run.i++){
  const tail=firstDraw6+run.i,y=future6(run.h,tail,false),f=flags6(y);
  for(const key in f)run.counts[key]=(run.counts[key]||0)+Number(f[key]);
  y.years.forEach((v,j)=>run.series[j].push(v.cash));
  y.finish.forEach((v,j)=>run.wealth[j].push(v));
  if(run.i%500===0)run.points.push(y.years.map(a=>a.cash));
  for(let key of ['major','broken','lasting','negative','cross','refi','trouble',...(y.origin.edition===7?['linUnderwater']:[])])if(f[key]&&!run.examples[key])run.examples[key]=tail;
 }
 return run.i===runs6;
}
function finishStudy6(run){
 if(run.i!==runs6)throw Error('推演尚未完成');
 const band6=row=>{row.sort((a,b)=>a-b);return [.1,.5,.9].map(p=>cent((row[p*runs6-1]+row[p*runs6])/2))};
 return {counts:run.counts,band:run.series.map(band6),wealth:run.wealth.map(band6),points:run.points,examples:run.examples};
}
