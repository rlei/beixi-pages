'use strict';
const Ledger28=(()=>{
 const model=typeof module==='object'?require('./model.js'):BX13;
 const presets=[
  ['码头与老街','BX27-P4I0K-DCDABBBBBA-CABABBABAA-BAABBCADBA'],
  ['往返两岸','BX27-P4HT2-CCBCAACCAA-DAABCAABAA-AACBBCABBA'],
  ['街灯又亮了','BX27-P4HZJ-CCBCAACABA-BCABBAACAA-DDBBBAAAAA']
 ];
 function series(h,z){
  const events=new Map(),early=new Map(),later=new Map(z.r.hist.map(q=>[q.y,q]));
  for(const entry of h.log){
   early.set(entry.year,entry.s);
   if(entry.v){
    const {winner,a,inc,limited}=entry.v;
    events.set(entry.year,{winner,a,inc,limited,original:true,grant:entry.d.bank||0,jobs:entry.d.jobs||0,cap:entry.d.cap||0})
   }
  }
  const money=n=>Math.round(n*100)/100;
  let party=0;
  let opening=money(h.log[0].s.fund-h.log[0].d.fund);
  const rows=z.B.path26.map((m,i)=>{
   const y=m.year,c=early.get(y),p=later.get(y),policy=z.B.terms28?.[i-12];
   const vote=events.get(y)||policy?.vote||null;
   const row={year:y,party:i<12?party:policy?.party??null,vote,policy,
    pop:m.pop,u:m.u,works:m.works,cargo:m.cargo,fund:m.fund,jobs:m.portJobs,employed:m.employed,
    gdp:m.gdp,pay:m.wage/m.pop,consumer:m.consumption/m.pop,labor:100*m.wage/m.gdp,
    graduates:policy?.skilled||0,retained:policy?.retained||0,routes:policy?.orders||0,
    projects:policy?.projects||0,school:policy?.school||0,freight:policy?.freight||0,
    bank:p?p.firmCash:c.bank,cap:p?p.cap:c.cap,share:p?p.zStake:c.share,failed:p?.firmFailure||0,
    emp:p?p.emp:y===2038?z.row.emp41:z.B.staffLog.filter(l=>l.y<=y).at(-1)?.after||0
   };
   // The annual balance includes events outside the ordinary city accounts,
   // e.g. school aid, commitments on election night, and bank settlements.
   const income=money(m.tax+m.transfer+m.premium);
   const expense=money(m.public+m.works+m.ui+m.interest);
   const change=money(m.fund-opening);
   const other=money(change-m.margin);
   Object.assign(row,{opening,change,income,expense,other,serviceCost:m.public,insurance:m.ui,interest:m.interest,
     special:policy?.limit||0,drawn:policy?.spent||0,core:m.margin});
   opening=m.fund;
   if(vote)party=vote.winner;
   return row
  });
  return {rows,results:z.row,staff:z.row.staff,law:z.row.law,reorg:rows.find(r=>r.failed)?.year||null}
 }
 function load(code){
  const {seed,moves,live}=model.decode(code);
  if(live!==27)throw Error('version');
  const g=model.play(seed,moves,live);
  if(!g.z||g.s.votes.length!==3)throw Error('incomplete');
  const pos=g.choices.findIndex(q=>q.mode==='staff'),original=g.z.row.staff;
  const cache=new Map(),base=series(g,g.z);
  cache.set('base'+original,base);
  function run(mode,staff=original,budget='flex'){
   if(!['flex','fixed','long'].includes(budget))throw Error('budget');
   const key=mode+staff+(mode==='base'?'':budget);
   if(cache.has(key))return cache.get(key);
   if(!['auto','base','harbor','sail'].includes(mode)||![0,1,2].includes(staff)||pos<0)throw Error('input');
   const choices=moves.slice();choices[pos]=staff;
   const h=staff===original?g:model.play(seed,choices,live);
   if(h.choices.some((q,i)=>i!==pos&&(q.mode!==g.choices[i].mode||q.label!==g.choices[i].label)))throw Error('path');
   const {winner,roles}=h.s.votes.at(-1);
   const z=mode==='base'?h.z:h.settle(seed,true,{terms28:{mode,winner,roles,budget}});
   const result=series(h,z);
   cache.set(key,result);
   return result
  }
  return {run,base,original,code:g.code}
 }
 return {load,presets}
})();
if(typeof module==='object')module.exports=Ledger28;
