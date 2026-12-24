'use strict';
// An opt-in continuation of the BX27 town. Only the six new votes draw from
// this stream. No calls to the event, family or economic random streams.
const TermRules=(()=>{
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)),money=x=>Math.round(x*100)/100;
 // The two bids use the same opening accounts. A bid is a proposal, not
 // a second appropriation. Only the incumbent incurs any expense.
 function propose(p,year,regular,extra,headroom,u){
  const cost=11*1.003**(year-2027);
  const ordinaryPosts=p?0:Math.floor(.8*regular/cost);
  const counsel=p?0:money(regular-ordinaryPosts*cost);
  const addedPosts=p?0:Math.floor((u>=8?.70:.45)*extra/cost);
  const posts=ordinaryPosts+addedPosts;
  const reliefPlan=p?0:money(extra-addedPosts*cost);
  const basicSlots=p&&headroom<12?Math.min(2,Math.floor(regular/32)):0;
  const extraSlots=p?Math.min(4,Math.floor(extra/32),Math.max(0,Math.floor(12-headroom-basicSlots))):0;
  const slots=basicSlots+extraSlots;
  const promotion=p?regular-basicSlots*32:0;
  const links=p?extra-extraSlots*32:0;
  return {party:p,posts,postCost:money(cost*posts),addedPosts,counsel,reliefPlan,slots,extraSlots,links,works:slots*32+links,promotion}
 }
 // Allocate part of completed ordinary works to two long-lived programs.
 // This is a split of an existing appropriation, not an additional expense.
 function build(rule,works,pop,training){
  const pool=rule.long?Math.floor(Math.min(.20*Math.max(0,works),.045*pop)):0;
  const share=rule.party===0?.8:.2;
  const school=Math.floor(pool*share/4)*4;
  rule.projects=pool;rule.school=school;rule.freight=pool-school;
  rule.general=money(works-pool);
  if(pool>works+.01||rule.general<0||school>pool||!Number.isFinite(pool))throw Error('project allocation');
  // One training place costs 4 万. Completion leaves a mobile cohort from next year.
  rule.graduates=money(school/4*(training?.80:.70));
  return pool
 }
 function match(rule,gross,job,tech,A,J,redeploy,t,D,V,capital,W,available){
  // Offer retraining only against automated work in sectors with orders.
  // Limit hiring by sales after estimated depreciation, production tax,
  // automation fees and the existing wage bill. No guaranteed jobs.
  let room=0;
  const openings=[];
  for(let i=1;i<8;i++){
   const a=A[i]*tech,output=gross[i],wage=W[i]*1.004**t*(1+.27*a);
   const displaced=J[i]*output*(1-redeploy)*a/1.004**t;
   const surplus=V[i]*output*(1-.105*a)*.95-.06*capital[i]-job[i]*wage;
   openings[i]=Math.max(0,Math.min(displaced*.60,surplus/wage));
   room+=openings[i]
  }
  const offered=Math.min(Math.max(0,available),room>0?room*(1-Math.exp(-.75*rule.skilled/room)):0);
  if(offered)for(let i=1;i<8;i++)job[i]+=openings[i]*offered/room;
  rule.openings=money(room);
  return offered
 }
 function start(o,homes,seed,draw,options,last){
  const mode=options.mode;
  let party=mode==='auto'?options.winner:mode==='harbor'?0:1;
  let prior=o.citizens.map(h=>h.prev).concat(options.roles);
  let before=last,base=homes.map(h=>h.f.cash),stable=homes.map(()=>0);
  const slate=[];
  const flexible=options.budget!=='fixed',long=options.budget==='long';
 function open(year,x,town,last){
   const stage=town.stage,opening=money(x.fund);
   const regular=Math.floor(Math.min(120,.10*Math.max(0,last.works))*[1,.68,.35][stage]);
   const reserve=Math.ceil((last.public+last.ui)/6);
   const available=money(Math.max(0,opening-reserve));
   const extra=flexible&&!stage?Math.floor(available/3):0;
   const headroom=x.cap-Math.max(x.cargo,x.orders9||0);
   const bidsForCity=[0,1].map(p=>propose(p,year,regular,extra,headroom,last.u));
   const plan=bidsForCity[party],bids=Math.floor(plan.promotion/20);
   let outreach=0;
   for(let j=0;j<bids;j++)if(draw(seed,8200000+year*16+j)<.52)outreach++;
   // Connections open next year for four years, even after a change of party.
   // Smaller projects can win a partial tender. The volume is still subject to
   // competition and the existing capacity constraint inside city8.
   const activeLinks=slate.slice(-4).reduce((n,r)=>n+r.links,0);
   const chances=activeLinks/160;
   let linked=0;
   for(let j=0;j<Math.ceil(chances);j++)
    if(draw(seed,9100000+year*2048+j)<.52*Math.min(1,chances-j))linked++;
   // Only last year's completed projects can affect this year's economy.
   const prev=slate.at(-1);
   const skilled=prev?money(prev.skilled*.90)+prev.graduates:0;
   const network=prev?money(prev.network*.90+prev.freight):0;
   const routes=30*(1-Math.exp(-network/3000));
   let orders=0;
   for(let j=0;j<Math.ceil(routes);j++)
    if(draw(seed,10200000+year*64+j)<.70*Math.min(1,routes-j))orders++;
   const law={year,stage,flexible,long,skilled,network,orders,retained:0,opening,reserve,available,regular,extra,spent:extra,limit:regular+extra,
    ...plan,other:bidsForCity[1-party],relief:0,topup:0,bids,outreach,activeLinks,linked,exam:0,vote:null};
   slate.push(law);
   return law
 }
 function finish(rule,row,x,town,L,Z){
   const year=rule.year;
   rule.change=money(x.fund-rule.opening);
   rule.otherNet=money(rule.change-row.margin);
   if(Math.abs(rule.limit-rule.postCost-rule.counsel-rule.relief-rule.works-rule.promotion)>.011||
     rule.spent<0||rule.spent>rule.extra+.001||rule.extra>rule.available/3+.001||
     (rule.stage&&rule.extra)||!Number.isFinite(rule.change+rule.limit))throw Error('council budget '+year);
   homes.forEach((h,i)=>stable[i]+=Number(!!h.f.secure));
   if(mode!=='auto'||(year-2038)%4!==0)return;
   const inc=party===0?1:-1;
   const unemployment=money(row.u-before.u),cargo=row.cargo-before.cargo;
   const hardship=.28*Number(x.fund<0)+.35*Number(town.stage>0);
   const labour=clamp(-.095*unemployment,-.62,.62);
   const trade=clamp(.015*cargo,-.38,.38);
   const shift=labour+trade-hardship;
   const poll=[],random=j=>draw(seed,8100000+128*(year-2039)+j);
   const cast=(j,value)=>{
    const prob=clamp(1/(1+Math.exp(-value)),.04,.96);
    poll.push(+(random(j)>=prob))
   };
   let interrupted=0;
   homes.forEach((h,j)=>{
    const src=o.citizens[j],f=h.f,poor=src.g<=1;
    const insecure=stable[j]<3;
    if(insecure)interrupted++;
    const policy=(.22+.2*poor)*(src.security+.55)-(.15+.12*src.g+.15*(src.sector===1))*(src.trusted+.55)
     +.20*!!(h.port&&o.union)+.16*insecure;
    const memory=1.7*src.bias+(prior[j]===0?1:-1)*.52*src.loyal;
    const home=clamp((f.cash-base[j])*.026,-.3,.25)+(stable[j]-3)*.17
     -.55*(f.badLast>=year-3)-.22*(f.cash<0);
    const rating=labour*(poor?1.12:.9)+trade*(h.port?1.3:.65)-hardship+home;
    cast(j,memory+policy+inc*rating)
   });
   // The three households retain a voice but no longer have a player ballot.
   const ties=[1.15,.42+.3*!L.secure,-.7-.28*(x.bank<150)];
   ties.forEach((tie,k)=>cast(98+k,tie+(prior[98+k]===0?.34:-.34)+inc*(shift-.34*!![null,L,Z][k]?.board)));
   const a=poll.reduce((n,v)=>n+(v===0),0),winner=+(a<51);
   rule.vote={a,winner,inc:party,switched:poll.filter((v,j)=>v!==prior[j]).length,interrupted,unemployment,cargo,from:before.year};
   party=winner;prior=poll;before=row;base=homes.map(h=>h.f.cash);stable.fill(0)
  }
  return {open,finish,slate}
 }
 return {start,propose,build,match}
})();
if(typeof module==='object')module.exports=TermRules;
