'use strict';
// Single view model for the live game and its archive. Never consume a game random draw.
const CityState91=(()=>{
 const sat=x=>Math.min(1,Math.max(0,x)), round=Math.round;
 const empty={jobs:1000,cap:100,cargo:88,demand:88,pop:100,spend:100,home:54,bank:520,fund:950,
  serviceQuality:92,bankrupt:0,ai:0,credit:.12,bus:true,stage:0,foreign:false,failed:false,late:0,listed:0,
  level:0,sales:0,abroad:0,students:0,board:0,land:0,train:false,channel:false,road:false,school:false,
  apprenticeship:false,coop:false,repair:0,auto:-1,union:false,route:false,dispatch:false,nightShift:false,
  routeWin:0,publicStake:0,loan:0,closed:false,craneBoat:false,law:-1,bankPolicy:-1,invest:0,owner:false,dividend:0,force:false,linBoard:false,linCash:4,linBad:false,unexpected:0,sold:0};
 function town(k,h){
  return {serviceQuality:k.quality,credit:k.credit,bus:k.quality>=77,stage:k.stage,foreign:k.foreign,failed:!!k.failed,
   bankrupt:h?.cases??k.cases??0,late:h?.late??k.late??0,listed:k.listed||0,sales:h?.sales??k.sale??0,bankPolicy:k.policy,level:k.level};
 }
 function read(s,year,title){
  const k=s.civic,e=s.eco,q=s.track,p=s.promises||[],wg=s.ward||[],finished=q.length;
  const auto=s.auto<0?0:[.38,.22,.07][s.auto];
  return {...empty,year,jobs:s.jobs,cap:s.cap,cargo:e.cargo,demand:e.local+e.region+e.world,
   pop:e.pop,spend:e.spend,home:e.home,bank:s.bank,fund:s.fund,...town(k,s.pending9),
   ai:auto,auto:s.auto,school:!!s.training,apprenticeship:!!s.apprentice,land:({housing:1,market:2,yard:3})[q[2]]||0,
   road:p.includes('road'),train:q[3]==='rail'&&!/航道|接通新线/.test(title),channel:q[3]==='rail'&&/航道|接通新线/.test(title),
   route:q[4]==='away'||q[5]==='route',union:s.union,coop:s.coop,repair:q[9]==='out'?-1:q[9]==='in'?1:q[9]?2:0,
   dispatch:p.includes('upgrade'),nightShift:q[10]==='hire',craneBoat:q[10]==='rentgear'&&year===2040,
   routeWin:finished>=11?(s.renew?1:-1):finished>=4?(s.contract?1:-1):0,publicStake:e.publicShare||0,
   loan:s.debt,owner:!!s.lin?.owner,linCash:s.cash,linBoard:!!s.lin?.board,linBad:!!s.lin?.bad,force:!!s.lin?.sale,law:s.law,invest:e.reinvest||0,dividend:e.per||0,
   students:wg.filter(w=>w.offer===year).length,abroad:wg.filter(w=>w.who.startsWith('跨港')).length,
   board:wg.filter(w=>w.f?.board).length};
 }
 function grow(a,b){
  // Stock is persistent. Activity, vacancy and maintenance can move in either direction.
  const housing=+(b.pop>=102&&b.credit<.54)+ +(b.pop>=106&&b.spend>104&&b.credit<.42)+ +(b.pop>=111&&b.home>53&&b.credit<.33);
  const stores=+(b.cap>=115||b.cargo>=104)+ +(b.cap>=142||b.cargo>=128)+ +(b.cap>=171||b.cargo>=154);
  return {...b,sold:b.force?b.year:a?.sold||0,blocks:Math.max(a?.blocks||0,housing),sheds:Math.max(a?.sheds||0,stores),
   cranes:Math.max(a?.cranes||2,2+ +(b.cap>=115)+ +(b.cap>=149)+ +(b.cap>=178)),
   high:Math.max(a?.high||0,+(b.bank>=800&&b.credit<.45)+ +(b.bank>1520&&b.invest>5)),
   dock:Math.max(a?.dock||0,+(b.cap>=125)+ +(b.cap>=154)),peak:Math.max(a?.peak||0,b.cargo)};
 }
 function start(){return grow(null,{...empty,year:2030,opening:true})}
 function rows(h,t){
  const seq=[],hist=new Map(),special=h.log.find(l=>l.year===2033)?.title||'';
  const lane=h.log.find(l=>l.year===2032)?.title==='铺设货运专用道';
  // During hearings the ballot is still open; use today's books. After the count the same year is replaced.
  for(const l of h.log)hist.set(l.year,l.s);
  if(h.s.track.length)hist.set(2029+h.s.track.length,h.s);
  for(const [year,s] of hist)seq.push(grow(seq.at(-1),{...read(s,year,special),road:year>=2032&&lane}));
  if(t){
   const f=seq.at(-1);
   for(const v of t.hist){
    const d=v.district;
    seq.push(grow(seq.at(-1),{...f,...town(v.town),year:v.y,jobs:v.jobs,cap:v.cap,cargo:v.cargo,demand:v.demand,
     pop:v.pop,spend:v.spend,home:v.home,bank:v.firmCash,fund:v.fund,ai:f.ai+(1-f.ai)*v.ai,invest:v.invest,
     board:d.board,abroad:d.abroad,students:d.learning,closed:!!v.firmFailure,loan:v.town.loan,owner:v.linOwner,force:!!v.sale,linCash:v.linCash,linBoard:!!v.linBoard,linBad:!!v.linDefault,unexpected:v.accident,publicStake:v.publicStake,dividend:v.dividend,
     craneBoat:false,nightShift:false,routeWin:v.firmFailure?-1:0}));
   }
  }
  return seq;
 }
 function view(b){
  const occ=sat(.79+(b.pop-100)*.018+(b.spend-100)*.004-b.board*.007-b.listed*.012);
  const foot=sat(.67+(b.spend-100)*.016+(b.jobs-1000)/2200-b.bankrupt*.023-b.board*.004);
  const trade=sat((b.spend-64)/54-b.bankrupt*.016);
  const cargo=sat((b.cargo-25)/146),q=sat((b.serviceQuality-20)/72),workers=sat((b.jobs-530)/750);
  const slots=2+b.dock,berthed=b.cargo>0?Math.min(slots,Math.max(1,Math.ceil(b.cargo/42))):0;
  const waiting=Math.min(3,Math.max(0,Math.ceil((b.demand-b.cap-2)/18)));
  return {...b,occ,trade,foot,q,workers,flow:cargo,berthed,waiting,
   trucks:b.cargo?Math.max(1,round(cargo*11+(b.road?2:0))):0,cars:round(foot*9+occ*4),
   shops:Math.min(10,round(10*trade)),lights:round(12*q),learners:Math.min(12,b.students),
   ferries:1+ +(b.abroad>=6||b.route)+ +(b.abroad>13),
   robots:b.auto<0?0:Math.min(b.cranes,round(b.ai*b.cranes*1.72)+(b.repair===-1?1:0))};
 }
 return {rows,view,start};
})();
function cityRows9(h,t){return CityState91.rows(h,t)}
if(typeof module==='object'){module.exports=cityRows9;Object.assign(module.exports,CityState91)}
