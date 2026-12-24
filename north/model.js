const NorthIndustry=(()=>{const module={exports:{}};// Municipal capex includes the new north ridge parcels.
// tag, cost, minimum construction seasons, public posts, running costs,
// gross new outside sales at maturity, mix, two party weights.
const defs=[
 ['uni',940,4,27,57,870,[0,0,0,0,.24,.31,.30,.15],2.2,1.05],
 ['med',530,3,35,60,430,[0,0,0,0,.14,.26,.50,.1],2.6,.65],
 ['sport',720,4,8,66,1030,[0,.15,0,0,.30,.05,.50,0],1.45,.75],
 ['aero',760,4,0,34,2750,[0,.08,.56,0,0,.36,0,0],.65,2.7],
 ['wind',490,3,0,28,1920,[0,.23,.49,0,0,.28,0,0],1,2.15]
];
let clip=(x,l=0,h=1)=>Math.max(l,Math.min(x,h));
module.exports=(s,B,y,prev,tech,args,cfg)=>{
 const last=B.path26.at(-1),q=B.policy28,roll=(i,j=0)=>B.r(i,148,j);
 const list=s.projects=prev.projects.map(p=>({...p}));
 const talent=clip(q.skilled/540+.14*!!args.training+.20*list.some(p=>p.id===0&&p.open&&p.open<=y));
 const econ=clip((last.gdp-82500)/50000),supply=clip((last.industry-19500)/13000);
 const port=clip((last.cargo-60)/80),capability=.43*supply+.34*talent+.23*tech;
 s.goal=prev.goal??(2+ +(roll(2039,0)<.18+.45*econ+.14*tech));
 const slack=B.path26.slice(-3).some(m=>m.u>4);
 const n=list.length, window=2040+n*7+Math.floor(3*roll(2039,1+n));
 const finance=(!cfg.delay||B.path26.slice(-3).some(m=>m.u>4))&&!q.stage&&q.opening>=0&&last.works>=870;
 if(n<s.goal&&y>=window&&finance&&!list.some(p=>!p.open)&&y<=2061){
   const ok=[last.pop>=9650&&talent>=.26&&econ>.18,last.pop>=9200&&last.service>80,last.pop>=9930&&last.consumption>=39600,capability>=.46&&last.industry>=25700,last.cargo>=83&&last.industry>=21200];
   const fit=[.42+talent,.48+clip((last.pop-9200)/1500),.34+econ,.28+capability,.14+port+.32*supply];
   let best=Infinity, id=-1;
   for(let j=0;j<defs.length;j++){
    if(list.some(x=>x.id===j)||!ok[j]||y+defs[j][2]>2064)continue;
    const weight=fit[j]*defs[j][7+q.party],val=-Math.log(Math.max(1e-10,roll(2039,10+10*n+j)))/weight;
    if(val<best){best=val;id=j}
   }
   if(id>=0)list.push({scale:cfg.lean&&!slack?.25:1,year:y,id,cost:defs[id][1],open:0,paid:0,party:q.party,good:roll(2039,51+id)<[.83,.93,.58,.48+.32*capability,.58+.23*port][id]});
 }
 
 
 for(const p of list){
  if(!p.open||p.open>y)continue;
  const [name,cost,years,staff,op,orders,weights]=defs[p.id];
  const ramp=Math.min(1,(y-p.open+1)/3), qual=p.id===0||p.id>2?.73+.27*talent:.94+.06*talent;
  if(cfg.flex&&(!cfg.gate||p.id<=1||(p.good&&y>=p.open+2))&&slack&&finance&&p.scale<1&&y<2063&&!p.expand&&!list.some(j=>!j.open||j.expand&&!j.done))p.expand=y;
  const scale=p.done&&p.done<=y?1:p.scale;
  const utilization=ramp*qual*scale;
  const demand=p.good?1:.19;
  const shock=.72+.56*roll(y,77+p.id);
  const localMarket=clip(.70+.30*econ);
  const contract=orders*demand*utilization*shock*localMarket*(p.id===3?.67+.45*capability:p.id===4?.65+.45*port:1);
  const cap=clip((q.opening+400)/1500,.18,1)*[1,.50,.18][q.stage];
  const jobs=Math.floor(staff*utilization*cap+.0001);
  p.staff=jobs;p.output=contract*(staff>0?cap:.70+.30*cap);p.activeSize=scale;p.usable=utilization*cap;s.staff+=jobs;s.opex+=op*ramp*cap*scale;
  p.mix=weights.map(w=>p.output*w);for(let i=1;i<8;i++)s.extra[i]+=p.mix[i];
 }
 s.spend=s.opex;
};
module.exports.build=(s,B,y,investG)=>{
 const p=s.projects.find(p=>!p.open)||s.projects.find(p=>p.expand&&!p.done);
 if(!p||B.policy28.stage||B.policy28.opening<0)return 0;
 const [name,cost,years]=defs[p.id];
 const target=cost*(p.expand?1:p.scale);
 const add=Math.min(.25*investG,p.expand?cost*.375:target/years,target-p.paid);
 p.paid+=add;if(p.paid>=target-.0001){if(p.expand)p.done=y+1;else p.open=y+1}
 return add
}

return module.exports})(),NorthJobs=(()=>{const module={exports:{}};// id, label, parent project, credentials, starting pay, work preference, voice for the family album, visual
const roles=[
 ['大学讲师',0,[3,9],2,8.75,5,'在北汐大学教书','晚课的窗户','下课后，学生把椅子搬到了窗边。我们从那里看见第一班夜船靠岸。',15],
 ['科研助理',0,[1,5,8,9],2,8.55,5,'在北汐大学做研究','最后一组数据','实验室熄了灯，我在门边又站了一会儿。原来家门口也能做这些事。',4],
 ['病区护士',1,[13],1,6.85,2,'在综合医院做护理','交班前','早上交班前，病人托我把窗帘拉开。他说听了一夜雨，想看看海。','t2'],
 ['医学检验师',1,[5],2,8.32,5,'在综合医院做检验','白大褂的口袋','小时候怕去诊所，现在我每天上班，都从它留下的那道小门进去。',15],
 ['青训教练',2,[10,3],2,7.26,6,'带北汐的青少年队','跑道上','今天最慢的那个孩子跑完最后一圈，队友都在终点等他。',13],
 ['赛事运营专员',2,[2,7,10,16],1,6.92,1,'在体育场筹办比赛','散场以后','人散了，我绕着看台检查座位。靠海的那排，有人留下了一面小旗。',4],
 ['航电工程师',3,[1,8],2,10.48,0,'在航天中心做航电测试','天线转向海面','信号从天上绕了一圈回来。测试台前那几个人，一下都笑了。',4],
 ['精密检测员',3,[1,15],1,7.19,0,'给航天零件做检测','量具盒','师傅把那套量具交给了我。盒子里，最小的一格也有自己的编号。','t4'],
 ['海上风机检修员',4,[1,15],1,7.52,0,'坐船去修海上的风机','第一班运维船','从海上望回去，北汐只是一条细线。钟楼亮灯时，我们正好收工。','t4'],
 ['风电电气工程师',4,[1,8],2,9.78,0,'在风电站管电气系统','重新并网','风机重新转了，机房里有人拍了拍我的肩膀。我想起了技校的实训室。','t4']
];
const names=['北汐大学','北汐综合医院','北岭体育场','航天研发中心','海上风电基地'];
const zones=[15,10,16,17,18];
const areas=['大学实验班','临床与护理','运动与赛事','航电与检测','海上电气'];
function guide(k,B,r){
 const row=B.path26.at(-1),projects=row.test?.projects||[];
 k.nGuide=projects.map(p=>({id:p.id,open:!!p.open&&p.open<=row.year,active:p.usable||0}));
 k.nGuide.sort((a,b)=>r(k.j,0+a.id)-r(k.j,0+b.id));
}
function boost(k,d,f){
 if(!k.nGuide)return 0;
 let best=0;
 for(const p of k.nGuide)for(const [,id,fields,min,,aim] of roles){
  if(p.id!==id||d<min||!fields.includes(f))continue;
  const weight=p.open?.58+.42*p.active:.32;
  best=Math.max(best,(.092+.07*(k.aim===aim)+.035*k.fieldSkill)*weight)
 }
 return best
}
function enrol(k,degree,r){
 if(!degree||!k.nGuide)return;
 const campus=k.nGuide.find(p=>p.id===0&&p.open);
 if(degree===2&&campus&&r(k.j,8)<.24+.52*campus.active+.10*(k.asset<26))k.nCampus='北汐大学';
 if(degree===1)k.nCampus='北汐技校';
 const match=k.nGuide.find(p=>roles.some(([,id,fields,min])=>p.id===id&&fields.includes(k.major)&&degree>=min));
 if(match&&r(k.j,9)<(match.open?.80:.43)){
  k.nStudy=match.id;k.nProgram=k.major===13?'病区护理实训':k.major===5&&match.id===1?'医学检验方向':areas[match.id];
  k.subject=k.entrance=k.subject+' · '+k.nProgram;
 }
}
function vacancies(B,q,kids,r){
 const s=B.path26.at(-1).test,open=s.projects.filter(p=>p.open&&p.open<=q.y);
 const shortlist=[];
 for(const p of open){
  // The representative cohort only competes for a subset of active posts.
  const posts=p.staff+Math.floor(p.delivered/[27,21,19,31,27][p.id]);
  if(!posts)continue;
  const slots=Math.min(posts,Math.max(1,Math.round(posts*.105)));
  const qualified=kids.filter(k=>k.finish<=q.y&&roles.some(([,id,f,d])=>id===p.id&&f.includes(k.major)&&Math.max(k.degree,k.finish===q.y&&!k.dropout?k.school:0)>=d));
  const score=k=>1.2*(roles[k.role-40]?.[1]===p.id)+.21*(k.nStudy===p.id)+.13*k.ability+.12*k.fieldSkill+r(k.j,12+(q.y-2052)*7+p.id);
  qualified.sort((a,b)=>score(b)-score(a));
  shortlist.push({p,eligible:new Set(qualified.slice(0,slots).map(k=>k.j)),odds:Math.min(.86,.32+.43*p.usable+.075*p.good+.11*(p.delivered>500))})
 }
 q.nJobs=shortlist;
}
function hire(k,q,offer){
 if(!q.nJobs)return;
 for(const {p,eligible,odds} of q.nJobs){
  if(!eligible.has(k.j))continue;
  for(let i=0;i<roles.length;i++){
   const [label,id,fields,min,wage,aim]=roles[i],d=i+40;
   if(p.id!==id||!fields.includes(k.major)||k.degree<min)continue;
   if(d===42&&k.nStudy!==1)continue;
   if(d===43&&k.nStudy!==1)continue;
   if(d===40&&k.degree<3&&k.stable<2)continue;
   const rand=n=>q.nDraw(k.j,150+(q.y-2052)*36+i*3+n),stay=k.role===d;
   const chance=stay?.965:Math.min(.90,odds+.075*(k.nStudy===id)+.08*(k.ability-.55));
   if(rand(0)>chance)continue;
   const pay=wage+.18*Math.min(5,k.tenure||0)*stay+.65*(rand(1)-.5)+.22*(k.degree===3);
   offer(d,pay,1.42*(k.aim===aim)+.77*(k.nStudy===id),id<=1?.86:.56,names[id]+'正在招聘，所学专业符合'+label+'的要求',rand(2))
  }
 }
}
module.exports={roles,names,zones,guide,boost,enrol,vacancies,hire}

return module.exports})(),NorthTrade=(()=>{const module={exports:{}};const sector=[0,.10,.46,.24,.05,.15,0,0],house=[0,.1,1-8/23-.45,.15,.74,.32,.58,.08];
function start(B,y,cfg,tech,args){
 const hist=B.path26,prev=hist.at(-1)?.test;
 // Imports remain necessary until workshops and vocational training can deliver.
 const rate=y>=2039&&cfg.buy?Math.min(.28,.08+.095*Math.max(0,Math.min(1,(hist.at(-1).industry-17000)/16000))+.065*Math.min(1,(B.policy28?.skilled||0)/500)+.025*!!args.training+.015*prev.projects.some(p=>p.id===4&&p.open&&p.open<y)):0;
 const s={rate,factors:[],cost:[],margin:[],rates:Array(8).fill(0),pr:[],rebates:[],pool:y>=2040&&cfg.buy?Math.max(0,prev.inv-(cfg.net?prev.dep7:0))*rate*.50:0,bought:0,relief:0,households:0, sales:0,extra:Array(8).fill(0),staff:0,spend:0,projects:[],build:0,opex:0};
 if(y>=2039&&cfg.price)for(let i=1;i<8;i++){
   const ref=(hist[9].test.cost[i]+hist[10].test.cost[i]+hist[11].test.cost[i])/3;
   s.rates[i]=Math.max(0,Math.min(.05,cfg.price*(ref-prev.cost[i])/.95,.5*prev.margin[i]));
 }
 if(y>=2039&&cfg.dev)NorthIndustry(s,B,y,prev,tech,args,cfg);
 return s
}
function project(s,i,origin,C,order,v){
 const part=origin*house[i]*C/order, bonus=part*s.rates[i]/(1-s.rates[i]);
 const projected=origin+bonus+(s.pool*sector[i]+s.extra[i])/v;
 s.pr[i]=projected;s.rebates[i]=bonus/projected;s.households+=v*part;
 return projected
}
function sold(s,i,q,v){
 const f=q/s.pr[i], amount=v*q*s.rebates[i];s.factors[i]=f;s.relief+=amount;s.bought+=s.pool*sector[i]*f;s.sales+=s.extra[i]*f;
 return amount
}
module.exports={start,project,sold}
module.exports.allocate=NorthIndustry.build

return module.exports})(),NorthTerms=(()=>{const module={exports:{}};'use strict';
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
 function match(rule,gross,job,tech,A,J,redeploy,t,D,V,capital,W,available,rebates){
  // Offer retraining only against automated work in sectors with orders.
  // Limit hiring by sales after estimated depreciation, production tax,
  // automation fees and the existing wage bill. No guaranteed jobs.
  let room=0;
  const openings=[];
  for(let i=1;i<8;i++){
   const a=A[i]*tech,output=gross[i],wage=W[i]*1.004**t*(1+.27*a);
   const displaced=J[i]*output*(1-redeploy)*a/1.004**t;
   const surplus=V[i]*output*(1-.105*a-rebates[i])*.95-.06*capital[i]-job[i]*wage;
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

return module.exports})();
const CouncilRule=NorthTerms;
// Generated by node model13/build.cjs
const BX13=(()=>{
const E=NorthTrade;const TRIAL_CFG={dev:true,price:.5,buy:.2,gate:true,lean:true,flex:true,svc:.5};
const load={};
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// Beixi city lab, amounts in 2027 万元. The live port supplies realised cargo,
// accounting profit, corporate tax, staffing impulse and investment constraints.
// The synthetic panel is a sample, never the number of people entitled to a payment.
const R=Math.round, m=x=>R(x*100)/100,c=(x,l=0,h=1)=>Math.max(l,Math.min(x,h));
const V=[3000,12000,23000,9000,14000,14000,8000,5000,8000,4000];
const J=[160,640,1000,360,950,480,420,90,620,280],W=[10,8.5,10,10,7,15,8,10,11,12];
const D=[900,1920,3910,1980,980,980,640,1400,1180,640];
const A=[.88,.75,.73,.40,.55,.84,.29,.48,.31,.52],growth=[0,.39,.45,.14,.12,.43,.09,.015];
const verify=(ok,name)=>{if(!ok)throw Error('BX26 '+name)};
function start26(opt){
 this.move26={away:false,first:0,back:0,awayYears:0,commute:0,contact:0,localLoss:0,remoteLoss:0,blocked:0,events:[]};
 this.urban26={pop:10000,u:.05,cons:1,svc:1,asset:1,rev:15282,res:0,last:0,trade:0,k:D.map(x=>x/.06),jobs:5000,vol:88,stress:0,lev:0};
 this.pace26=opt.pace26||1;
 this.migration26=opt.migration26!==false;
 this.detail26=!!opt.detail;
 this.path26=[];this.trends26=[91,92,93].map(k=>this.r(2027,k));
}
function normal26(B,y,stream){
 const u=B.r(y,stream),v=B.r(y,stream+1);
 return Math.sqrt(-2*Math.log(Math.max(.0000001,u)))*Math.cos(6.283185307*v)
}
function update26(y,args){
 const P=this.urban26,t=y-2027,B=this,M=B.move26;
 const {cargo,jobs,credit,auto,out,profit,tax,law,ai,fund,home,training,climate,quality}=args;
 const rnd=i=>normal26(B,y,48+2*i);
 const h=Math.min(t,37),prog=(1-Math.exp(-h/21))/(1-Math.exp(-37/21));
 const trend=B.trends26[0];
 const tech=TRIAL_CFG.zero?0:c((.45+.53*trend)*prog*B.pace26*.77+.23*ai);
 const a0=c([.4,.19,.04][auto]+.004*Math.min(t,11)+(out?.06:0));
 const dockAI=TRIAL_CFG.zero?0:a0+(1-a0)*ai;
 const trial=E.start(B,y,B.v27?TRIAL_CFG:{},tech,args);
 const taxrate=law===0?.10:.20;
 const delta=c(.0016*rnd(0)+.0015*(B.trends26[1]-.5)-.048*(P.u-.05)+.017*(P.svc-1)-.006*(home/54-1)+.00003*(quality-92),-.022,.016);
 const pop=t?Math.max(5000,R(P.pop*(1+delta))+(M.change||0)):10000;
 const density=pop/10000,hh=R(pop/2.5),work=5000/.95*density;
 // Labour and nonmarket production. The maintenance budget is less elastic than headcount.
 const size=.41+.59*density,reqI=1400*(.57+.43*density),oldDebt=Math.max(0,-fund);
 let staff=0,ws=0,depG=0,task=0,vpub=0;
 const job=[],va=[],autoTask=[],taxable=[],gift=[],spare=[],gross=[],capital=P.k.slice();
 for(let i=8;i<10;i++){
  const a=autoTask[i]=A[i]*tech;task+=J[i]*a;
  job[i]=J[i]*size*(1-.47*a);staff+=job[i];ws+=job[i]*W[i]*1.003**t;depG+=size*D[i];
 }
 const goods=2000*size*(1+.27*tech);
 const stress=c(1.25*(ws+depG+goods+reqI+work*P.u*1.8-587*density-P.rev)/15282+.23*oldDebt/15282-.12*Math.max(0,fund)/15282,0,.52);
 const cut=c(stress-.025,0,.36),investG=reqI*(1-Math.min(.75,2*stress))+Math.min(.33*Math.max(0,fund-(B.policy28?.extra||0)-3820),1.85*reqI);
 if(B.v27&&y>=2039)trial.build=E.allocate(trial,B,y,investG);
 let gdp=0,payroll=0,emp=0,depr=0,production=0,profits=0,corp=0,entitled=0,leak=0,owners=0,inv=0;
 for(let i=8;i<10;i++){job[i]*=1-cut;if(i===8&&B.policy28)job[i]+=B.policy28.posts;if(i===8)job[i]+=trial.staff;emp+=job[i];const w=job[i]*W[i]*1.003**t;payroll+=w;va[i]=w+D[i]*size;vpub+=va[i];taxable[i]=gift[i]=0}
 gdp=vpub;depr=depG;
 const publicCost=vpub+goods*(1-cut)+trial.spend+(B.policy28?B.policy28.counsel+B.policy28.promotion:0);
 const trade=t?.84*P.trade+.057*rnd(2):0;
 const ex=Math.exp((.005+.006*B.trends26[2])*t+trade+.004*climate);
 const vol=cargo/88,build=(.44*density+.26*home/54+.30*(investG+(B.policy28?.links||0))/1400)*(.8+.2*P.asset);
 const buyer=(publicCost+investG)/15400,C=P.cons;
 const orders=[vol,.75*vol+.10*ex+.10*C+.05*density,8/23*vol+.45*ex+(1-8/23-.45)*C,
 .10*ex+.15*C+.15*density+.5*build+.10*buyer,.09*ex+.74*C+.12*density+.05*buyer,.45*ex+.32*C+.09*density+.14*buyer,
 .02*ex+.58*C+.30*density+.10*buyer,.08*C+.92*density];
 let want=0;
 const redeploy=training?.40:.32;
 for(let i=0;i<8;i++){
   const a=autoTask[i]=i?A[i]*tech:dockAI;task+=J[i]*a;
   const origin=orders[i]*(1+a*growth[i])*Math.exp(i&&t?.018*rnd(4+i):0);
   const projected=E.project(trial,i,origin,C,orders[i],V[i]);
   const capacity=1.15*(capital[i]*.06/D[i])**.78*(1+.56*a)*(.82+.18*P.asset);
   gross[i]=i?Math.min(projected,capacity):vol;spare[i]=Math.min(1.6,1.15*projected/capacity);
   job[i]=i?J[i]*gross[i]*(1-(1-redeploy)*a)/1.004**t:J[i]*c(1+(jobs-1000)/1100,.38,1.65);
   want+=job[i];
 }
 const posted=B.policy28?.long?CouncilRule.match(B.policy28,gross,job,tech,A,J,redeploy,t,D,V,capital,W,.975*work-emp-want,trial.rebates):0;
 want+=posted;
 const fill=c((.975*work-emp-job[0])/Math.max(1,want-job[0]));
 if(B.policy28)B.policy28.retained=R(posted*fill);
 emp+=job[0]+(want-job[0])*fill;
 const u=c(1-emp/work);
 for(let i=0;i<8;i++){
   const a=autoTask[i],q=gross[i]*(i?fill:1);
   if(i)job[i]*=fill;
   const fee=i?V[i]*q*.105*a:0;leak+=fee;
   const rebate=E.sold(trial,i,q,V[i]);
   const value=va[i]=i?V[i]*q-fee-rebate:V[0]*q;
   const dep=i?capital[i]*.06:Math.min(D[0]*(.8+.2*vol),value*.5);
   const pt=value*.05;
   // Actual port surplus from game replaces the lab estimate, residual = labour and local contractor pay.
   const w=i?job[i]*W[i]*1.004**t*(1+.27*a)*c(1-.55*(u-.05),.78,1.08):value-dep-pt-profit;
   const p=taxable[i]=i?value-dep-pt-w:profit;
   const it=i?Math.max(0,p)*.2:tax;
   if(i){trial.dep7=(trial.dep7||0)+dep;trial.cost[i]=(w/c(1-.55*(u-.05),.78,1.08)+dep+.95*fee)/(V[i]*q);trial.margin[i]=p/(V[i]*q)}
   const extra=Math.max(0,p-it-(1-taxrate)*(1-.05-(D[i]+J[i]*W[i])/V[i])*value);
   const savings=Math.max(0,J[i]*q*W[i]*(1-(1-(1-redeploy)*a)*(1+.27*a))-fee);
   // Port accounting already includes idle equipment, union contracts and finance.
   const shareable=i?Math.min(extra,.8*savings):Math.min(Math.max(0,p-it),.8*savings);
   const take=gift[i]=law===1&&!B.noCash25?Math.min(Math.max(0,p-it),m(.5*shareable)):0;
   entitled+=take;
   const post=p-it-take,paid=Math.max(0,post)*(i?.48:.22),keep=post-paid;
   owners+=paid*.6;
   if(i){
     const add=Math.max(0,Math.min(Math.max(0,dep+keep)+.16*dep,dep*(.97+.60*(spare[i]-1)+.26*a)+.19*Math.max(0,keep)))*c(1-.22*credit-.12*P.stress+.10*(P.asset-1),.70,1.04);
     capital[i]+=add-dep;inv+=add;
   }
   payroll+=w;profits+=p;corp+=it;gdp+=value;production+=pt;depr+=dep;
 }
 verify(Math.abs(payroll+profits+production+depr-gdp)<.00001&&u>=0&&u<1,'production');
 const levy=m(entitled),save=m(Math.min(.12*levy,Math.max(0,.5*levy-P.res))),draw=m(Math.min(P.res,Math.max(0,.82*P.last-levy)));
 const cash=m(levy-save+draw),res=m(P.res+save-draw);
 verify(Math.abs(P.res+levy-res-cash)<.0001&&res>=0,'dividend');
 const premium=B.noUI25?0:Math.min(.24*emp,.012*payroll),benefit=B.noUI25?0:1.8*(work-emp);

 let supplement=0;
 if(B.policy28){
   const rule=B.policy28;
   supplement=rule.relief=Math.min(rule.reliefPlan,Math.floor(benefit/3*100)/100);
   rule.topup=benefit>0?supplement/benefit:0;
   rule.spent=m(rule.extra-rule.reliefPlan+supplement);
   rule.limit=m(rule.regular+rule.spent);
 }
 const own=production+.07*payroll+.6*corp,grant=3600*density*Math.exp(.019*rnd(13)),rev=own+grant;
 const interest=.055*oldDebt,net=rev+premium-publicCost-investG-benefit-interest-(B.policy28?.works||0)-supplement;
 // Automatic stabilisation: 90% of a positive operating margin goes to local capital renewal.
 // Negative gaps cancel deferrable projects, up to 60% of the current infrastructure plan.
 const recurring=net+(B.policy28?.spent||0);
 const extraI=recurring>0?.90*recurring:-Math.min(-recurring*.8,.60*investG);
 const discretionary=m(net-extraI);
 const consume=.81*(.93*payroll-premium)+.94*(benefit+supplement)+.88*cash+.48*owners;
 const svc=(1-cut)*(1+.09*tech)*(.78+.22*P.asset)+(TRIAL_CFG.svc||0)*trial.staff/(900*size);
 const projects=B.policy28?CouncilRule.build(B.policy28,investG+extraI,pop,training):0;
 if(trial.build){
   const q=B.policy28;verify(q.general>=trial.build-.01,'no double counting');
   q.general=m(q.general-trial.build);q.facilities=trial.build;
 }
 const asset=.92*P.asset+.08*c((investG+extraI-projects-trial.build)/reqI,.12,1.4);
 this.urban26={pop,u,cons:.43*C+.57*consume/40383.06,svc,asset,rev,res,last:cash,trade,k:capital,jobs:emp,vol:cargo,stress};
 const row={year:y,pop,hh,gdp:m(gdp),employed:R(emp),u:m(100*u),ai:m(100*task/5000),wage:m(payroll),industry:m(va[2]),retail:m(va[4]),privateI:m(inv),exterior:m(leak),
    consumption:m(consume),service:m(100*svc),cut:m(100*cut),tax:m(own),transfer:m(grant),ui:m(benefit+supplement),premium:m(premium),public:m(publicCost),interest:m(interest),works:m(investG+extraI+(B.policy28?.works||0)),margin:discretionary,
    open:P.res,levy,pay:cash,save,draw,close:res,port:gift[0],per:cash/hh,away:M.away,event:M.event||'',fare:M.charge||0,commute:M.commute};
 verify(Math.abs(row.tax+row.transfer+row.premium-row.ui-row.public-row.interest-row.works-discretionary)<.05,'fiscal');
 if(this.detail26)row.sectors=va.map((v,i)=>[m(v),R(job[i]),m(autoTask[i]*100),m(taxable[i]),m(gift[i])]);
 row.test={projects:trial.projects,goal:trial.goal,inv,cost:trial.cost,margin:trial.margin,staff:trial.staff,
  bought:trial.bought,rate:trial.rate,relief:trial.relief,real:m(consume+trial.relief),build:trial.build,opex:trial.opex,
  sales:trial.sales,tech,party:B.policy28?.party,trained:B.policy28?.skilled||0};
 if(B.v27&&y>=2039){row.north=row.test;for(const p of trial.projects){
   p.delivered=trial.extra.reduce((sum,v,i)=>sum+(trial.factors[i]||0)*(p.mix?.[i]||0),0);
   p.applied=p.done&&p.done<=y?1:p.scale;
   p.phase=(!p.open||p.open>y)?(p.paid?Math.min(3,1+Math.floor(p.paid/(p.scale*p.cost)*2.999)):0):4;
   if(p.expand&&(!p.done||p.done>y))p.phase=5;
 }}
 verify(trial.bought<=trial.pool+.0001 && Number.isFinite(trial.relief+trial.bought+trial.sales+trial.staff),'trial');
 this.path26.push(row);
 return row;
}
function migrate26(y,L,x,o,contract,biz,unstable,rival){
 const M=this.move26,P=this.urban26,r=i=>this.r(y,104+i);
 M.change=0;M.charge=0;M.event='';M.voluntary=0;
 if(y===2039)M.commute=Math.max(contract?.away||0,this.path26.filter(a=>/外地检修|跨港|邻港|外运领班|外港司机/.test(a.station)).length);
 if(!this.migration26)return;
 function note(reason){
  M.event=reason;M.last=y;M.events.push({y,reason,away:M.away,cost:M.charge,sold:!!M.voluntary,equity:M.equity||0,commute:M.commute});
 }
 const reachable=M.commute>=2||M.contact>=2;
 const push=Math.max(0,P.u-.06)+.17*+(x.jobs<910)+.17*+(!x.renew)+.14*+(P.svc<.94);
 if(M.away){
  // A local vacancy or a return to family care can draw the family back. Moving costs must clear.
  const possible=y-M.last>=3&&L.cash>=2.6&&!L.claim;
  const chance=c(.008+.028*+(x.jobs>1000&&x.renew)+.020*+(x.skill&&P.u<.18)+.035*+(M.remoteLoss>=2)+.014*(P.svc>1)+.018*+(x.home<43)-.028*push,.005,.14);
  if(possible&&r(1)<chance){
    M.away=false;M.back=y;M.change=2;M.charge=1.3;L.cash=m(L.cash-M.charge);L.cost=x.rent;L.reset=y;L.board=false;M.equity=0;
    note(M.remoteLoss>=2?'邻港的工作也不稳了，林家搬回北汐找活。':'林家退了邻港的房子，搬回北汐租房。');
  }
 }else{
  const loss=unstable>=2||M.localLoss>=2;
  const allowed=y>=2041&&(!M.last||y-M.last>=4)&&!biz?.full&&!(biz?.active&&biz.term>=y);
  if(allowed&&(reachable||loss||L.board||push>.30)){
   const offer=c(.19+.34*reachable+.12*!!x.skill+.13*+(M.commute>=4)-.19*rival,.06,.82);
   const rent=c(R(x.rent+.45),2,5);
   const price=m(1.25+.46*rent+.35*!!L.owner);
   const eq=L.owner?m(x.home*.95-L.principal):0;
   const desire=c(.015+.042*reachable+.012*Math.min(M.commute,5)+.058*loss+.08*L.board+.15*push-.067*L.owner-.028*(x.skill&&x.renew)-.06*(x.per||0)-.038*+(biz?.active||false),.003,.35);
   if(r(2)<offer&&r(3)<desire){
    if(L.claim>0||L.cash+eq<price+.5){M.blocked++;if(M.blocked===1)M.event=L.claim>0?'林家的旧债还在重组，暂时搬不了家。':'邻港有工作，林家却凑不齐押金和搬家费。'}
    else{
     M.away=true;M.first||=y;M.change=-2;M.charge=price;M.equity=eq;M.voluntary=+L.owner;if(M.voluntary)L.relocationSale=y;
     L.cash=m(L.cash+eq-price);L.owner=false;L.principal=L.months=L.mPay=L.rate=0;L.cost=rent;L.reset=y;L.board=false;
     note((reachable?'在邻港干了几年，林川接到新的工作。':'林川接下邻港的工作。')+(M.voluntary?'家里卖掉房子，结清房贷，':'')+'一家人搬去了邻港。');
    }
   }
  }
 }
 if(M.away)M.awayYears++;
}
function work26(y,job,study,full,away,x,rival){
 const M=this.move26;
 const remote=/外地|跨港|邻港/.test(job.station);
 if(M.away){
   if(!full&&!study){
    job.secure=M.change<0||this.r(y,111)<c(.87+.055*x.skill-.25*rival-.04*M.remoteLoss,.38,.95);
    job.station=job.secure?(x.skill?'邻港检修员':'邻港仓库工'):'邻港零工';
    job.pay=m(job.secure?(x.skill?6.05:5.1)+Math.sign(this.r(y,112)-.5)*.8:(this.r(y,113)<.36?-1:1));
   }
   M.remoteLoss=job.secure?0:M.remoteLoss+1;
 }else{
   if(remote&&!study&&!full&&job.secure){M.commute++;M.contact++}
   M.localLoss=job.secure||study?0:M.localLoss+1;
 }
}
module.exports={start26,update26,migrate26,work26};

load["./metro26.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// Amounts in 万. Collect an annual ledger in cents, without drawing additional random numbers.
const round=Math.round, cents=x=>round(x*100),money=x=>cents(x)/100;
function init25(opt){
 this.premium25=3;this.fund25=0;this.last25=0;this.effect25=0;this.ledger25=[];
 this.noUI25=!!opt.noUI25;this.fixed25=!!opt.fixed25;this.noCash25=!!opt.noCash25;
 this.split25=Array(101).fill(0);
}
function open25(year,auto,outsourced,ai,profit,tax,law,oldLevy){
 // Weighted task replacement, not the percentage of people who lost their jobs.
 const start=[.4,.19,.04][auto]+.004*Math.min(11,year-2027)+(outsourced?.06:0);
 const index=start+(1-start)*ai;
 const rate=.32+.24*index;
 const base=Math.max(0,profit)*Math.min(1,1.65*index);
 const on=law===1&&!this.noCash25;
 const levy=on?(this.fixed25?oldLevy:Math.max(0,Math.min(profit-tax,round(base*rate)))):0;
 if(this.v26){
   const city=this.path26.at(-1);
   this.bill25={year,profit,tax,ai:city.ai/100,rate:on?.50:0,levy:city.port,opening:city.open,save:city.save,draw:city.draw,release:money(city.per*101),closing:city.close,
    feeRate:this.premium25,paid:0,contrib:0,net:0,claims:0,unemployed:0,withAid:0,withDiv:0,after:0,short:0,before:0,lin:0,linFee:0,linChild:0,linDiv:0,
    child:0,young:0,primary:0,adult:0,worker:0,households:0,city26:city};
   return city.port
 }
 const opening=this.fund25;
 // Save 12% while building a six-month buffer. Draw on it for a bad year, never borrow.
 const save=on&&!this.fixed25?money(Math.min(.12*levy,Math.max(0,.50*levy-opening))):0;
 const draw=on?money(Math.min(opening,Math.max(0,.82*this.last25-levy))):0;
 const release=money(levy-save+draw);
 this.fund25=money(opening+save-draw);this.last25=release;
 this.bill25={year,profit,tax,ai:index,rate:on?(this.fixed25?.35:rate):0,levy,opening,save,draw,release,closing:this.fund25,
  feeRate:this.premium25,paid:0,contrib:0,net:0,claims:0,unemployed:0,withAid:0,withDiv:0,after:0,short:0,before:0,lin:0,linFee:0,linChild:0,linDiv:0,
  child:0,young:0,primary:0,adult:0,worker:0,households:0};
 return levy
}
function allocate25(){
 const a=this.bill25;
 if(this.kind==='cash'&&Math.abs(this.rec.reduce((s,v)=>s+v,0)-a.release)>.0001)throw Error('wrong dividend');
 // The social dividend is per family line. The grown child receives half of the same share.
 if(this.kind==='cash'&&a.year>=2052){
  for(let i=0;i<101;i++){
   const amt=cents(this.rec[i]),part=Math.floor((amt+((a.year+i)%2))/2);
   this.split25[i]=part/100;this.rec[i]=(amt-part)/100;
   a.child+=part;
  }
 }
 if(this.kind==='cash'){
  if(this.v26&&this.move26.away){
    a.release=money(a.release-this.rec[1]-this.split25[1]);a.child-=cents(this.split25[1]);
    this.rec[1]=0;this.split25[1]=0;
  }
  this.civic25=this.rec.slice();
  a.primary=round(this.rec.reduce((s,v)=>s+v,0)*100);
  a.linDiv=money(this.rec[1]+this.split25[1]);
 }
}
function insure25(j,net,secure,kind=0,housing=0){
 // net is labour income AFTER ordinary necessities, before housing.
 // kind 1 = student/training/owner not looking for work, 2 = youth, 3 = excluded student.
 const a=this.bill25,youth=kind>=2,eligible=(kind===0||kind===2)&&!secure;
 if(this.v26&&j===1&&this.move26.away){
   if(youth)a.young++;else a.households++;
   // The neighbouring jurisdiction pays its own baseline insurance.
   const other=this.noUI25?0:eligible?Math.max(0,Math.min(1.8,money(.60*(2-net)))):secure?-Math.min(.24,Math.max(0,money(.03*net))):0;
   a.city26.otherAid=money((a.city26.otherAid||0)+other);return other;
 }
 const normalPay=this.noUI25||!eligible?0:Math.min(180,Math.max(0,round(60*(2-net))));
 const pay=normalPay+round(normalPay*(this.policy28?.topup||0));
 const fee=this.noUI25||!secure?0:Math.min(24,Math.max(0,round(this.premium25*net)));
 if(youth){a.young++;a.adult+=cents(this.split25[j])}else a.households++;
 a.claims+=+(pay>0);a.paid+=pay;a.contrib+=fee;a.net+=pay-fee;
 if(pay&&youth)a.worker+=pay;
 if(j===1){if(youth)a.linChild=pay/100;else{a.lin=pay/100;a.linFee=fee/100}}
 if(eligible&&net<0){
   const div=this.kind==='cash'?cents(youth?this.split25[j]:this.civic25[j]):0;
   const gap=Math.max(0,cents(housing-net));
   a.unemployed++;a.withAid+=pay;a.withDiv+=div;a.before+=gap;
   a.after+=Math.max(0,gap-pay-div);a.short+=+(gap-pay-div>0);
 }
 return (pay-fee)/100
}
function close25(x,per){
 const a=this.bill25;
 if(a.households!==101||a.young!==(a.year>=2052?101:0)||a.adult!==a.child||(a.release===0&&a.withDiv!==0)||a.paid-a.contrib!==a.net||a.primary+a.child!==cents(a.release)||
    (!this.v26&&cents(a.opening)+100*a.levy!==cents(a.closing)+cents(a.release))||a.closing<0||a.levy+a.tax>Math.max(0,a.profit))throw Error('social budget '+JSON.stringify(a));
 for(const k of ['primary','child','paid','contrib','net','worker','before','after','withAid','withDiv','adult'])a[k]/=100;
 // Contributions respond only to past deficits, not to an individual's history.
 this.premium25=Math.min(3,Math.max(1,money(this.premium25+.035*a.net)));
 const prior=x.fund;
 // Individual benefits measure panel hardship. City-wide expense is included once in metro26.
 if(this.v26){a.sampleNet=a.net;a.net=0}
 x.fund=money(x.fund-a.net);
 if(Math.abs(x.fund+a.net-prior)>.0051)throw Error('unbalanced social charges');
 // Lagged marginal spending. Baseline index is scaled to 10 万/household.
 // The existing jobs term already models lost earnings. Do not add a second unemployment shock.
 this.effect25=(.92*a.paid-.58*a.contrib)*10/101;
 a.per=per;a.cash=x.fund;a.spend=x.eco?.spend??x.spend;a.jobs=x.jobs;a.cargo=x.eco?.cargo??x.cargo;
 this.ledger25.push(a);return a;
}
module.exports={init25,open25,allocate25,insure25,close25};

load["./social25.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// A display-only layer. Preserve the order, cost, tag and id of each executable alternative.
const situations={
'锁住的控制柜':['谁来修无人吊机？','厂家愿意免费安装无人吊机，但要求独家维修十年。签了合同，本地电工就不能再接这些活了。'],
'夜班的最后一班车':['夜班工人怎么回家？','末班车晚上九点就走了，码头十一点才换班。公司招不够人，准备改用无人吊机。'],
'一张快到期的船票':['邻港来招吊机司机了','几名司机已经买好今晚的船票。工会想留人，公司却觉得现在正好可以换机器。'],
'海水漫过卸货线':['修旧码头，还是搬到高处？','海水淹了旧码头的电缆，保险只赔一部分。船东在等复工，工人也在等。'],
'码头和医院抢电':['医院和码头，先给谁通电？','新电缆明年才到。医院的新病房和无人码头今晚都想用电，变电站带不动两边。'],
'六点关门的托儿所':['家长上夜班，谁来接孩子？','托儿所六点关门。二十多名工人因为没人带孩子，放弃了码头的夜班。'],
'对岸也在裁人':['邻港也开始裁员了'],
'带孩子去上课？':['工人想学维修，孩子谁来带？'],
'一颗螺丝也不能换':['吊机坏了，厂家下周才来','本地电工会修。但去年签的合同规定，擅自拆开控制柜要赔钱。'],
'新电缆到了':['电网接通了，谁来检修？'],
'空下来的候车室':['把候车室改成夜校吗？'],
'回程车上还有空位':['要不要增开夜校班？'],
'图纸摊上了课桌':['谁来教工人修新吊机？','市里买下了图纸，能看懂的却只有几位老师傅。第一批学员该跟谁学？'],
'两座港口，一间车间':['维修厂先招谁？','邻港愿意分一半订单，条件是两边的学徒都能进厂。本地工人已经在等招工了。'],
'拆了老街，租户住哪儿？':['老街拆迁，租户住哪儿？'],
'预算表上空了一格':['市里急需一笔钱','西岸有块闲置土地。卖掉能马上补上财政缺口，租出去还能留下仓库。'],
'市里还发得出工资吗？':['市里下月的工资还没着落','西岸的旧宿舍旁有一座空仓库。财政局提议卖地筹钱，港口公司只想租仓库。'],
'市政府的第一次股东会':['西岸建堆场还是职工住房？','市里出资买过港口公司的股份。如今公司缺堆场，工人缺住房，西岸的空地只够建一样。'],
'学徒住在工具间':['学徒住不起附近的房子'],
'校门口的招租单':['技校附近的旧厂房怎么用？'],
'还差一张验收单':['能赶上航线验收吗？'],
'货到了，船还在等':['货车到了，码头却卸不过来'],
'卖地的钱还剩一笔':['卖地的钱还剩一笔','北汐的装卸能力已经达标。租户想要搬家补贴，港口公司希望市里修铁路。'],
'新房钥匙交给谁？':['第一批新房分给谁？','码头已有能力接下主航线。失业家庭申请了住房，公司也想用这批房子招技术工人。'],
'仓库里的第一场罢工':['仓库工人要求签长期合同','码头的装卸能力已经达标。西岸仓库却停了工，工人不愿再按天领工资。'],
'名单上那道横线':['新一轮招工开始了',x=>x.employed?'原来的班组少了好几个人。你暂时还有工作，要不要趁现在学门新手艺？':'原来的岗位没了。家里还得交房租，去学维修就得少挣一阵子钱。'],
'会读图纸的人':['技校在招维修学员','一台旧分拣机送到了技校。老师要教大家看电路图，码头也在招人拆机器。'],
'六点钟的渡船':['邻港招人安装设备','早上六点坐船，晚上很晚才能回家。工地有补贴，工程一完就得再找工作。'],
'旧工牌能换什么':['老同事来招人了','老同事想组一支转运队，问你愿不愿意去邻港。留在北汐，也可以回原来的班组。'],
'师傅要退休了':['老师傅要退休了','老师傅愿意把工具留给学维修的人。如果急着挣钱，他手里也有些短工。'],
'师傅只带最后一届':['当学徒还是先挣钱？','老师傅退休前还愿意带一批学徒。邻港的拆机队也在招人，当天就发补贴。'],
'家里只剩一把车钥匙':['要卖掉家里的车吗？','天还没亮，码头就开始招人。有车方便赶早班。卖了车，家里就有钱供你上技校。'],
'饭桌上那支笔':['要代表工友谈合同吗？','公司准备取消夜班。工友想请你出面，争取保留夜班，也把将来外包时的补偿写进合同。'],
'最后一盏夜灯':['夜班只留一个人？','公司打算撤掉夜班，只留一个人负责抢修。工友们想轮流值班，问你愿不愿意出面谈。'],
'船票背后的电话':['去邻港带队，还是留在本地？','邻港的领班请你带一队人过去。北汐也在招领班，但夜班可能要取消了。'],
'考官也是工友':['领班只招一个人','好几位老工人没通过电脑初筛。工会想争取轮流上夜班，给大家都留一份收入。'],
'工资条少了一栏':['夜班津贴快没了','机器已经能自动清点货箱。公司打算取消夜班，工友想用部分津贴换工作。'],
'副驾驶还空着':['开车接送工友吗？','上次你把车留了下来。现在工会想组织拼车，帮住得远的工友保住夜班。'],
'明年的房租':['要不要跟工友合伙开店？',x=>(x.cash<0?'家里已经透支了 '+Math.abs(x.cash)+' 万元。':'家里有 '+x.cash+' 万元存款，明年还要交房租。')+'工友想请你入股维修店，今晚就得交钱。港口公司也来找你签合同。'],
'卷帘门上的招租单':['码头对面有间店面出租','工友想租下店面，合伙开家维修店。港口公司也想留下你，愿意给一笔签约金。'],
'一台能自己停下的吊机':['新设计卖给谁？','你想出了改进吊机制动器的办法。公司愿意买下设计，工友想和你合伙把样机做出来。'],
'加班簿的最后一页':['以后由电脑安排加班','组长手里还有一份赶工的活。下个月起，谁能加班由电脑决定。工友想趁早合伙开店。'],
'老电工的图纸':['接手师傅的维修店吗？','师傅愿意留下工具和图纸。接手就得先付房租和材料费，也可以只帮他清完库存。'],
'夜班的维修单':['要不要接下夜间维修？','工友想自己接夜间维修，得先交设备押金。公司愿意付一笔钱，接手这批客户。'],
'师傅的最后一本通讯录':['师傅的老客户交给谁？','师傅把客户名单留给了你。工友想合伙开店，公司也愿意出钱接手。'],
'先付哪笔钱':['要续租，还是买房？','房东在等你答复。买房能安定下来，但哪怕以后失业，每月也得还房贷。'],
'钥匙压在桌上':['今天要交首付吗？','售楼员只肯把这套房留到傍晚。家里人担心，万一码头再裁员，月供怎么办？'],
'旧楼里的新住户':['旧楼翻修好了','老街的房子可以租，也可以买。加入租户互助会、帮忙照看楼院，可以少交一笔钱。'],
'离码头两站地':['住在渡口旁，还是租远一点？','渡轮站旁有小户型出售。远处的出租房有班车接送，入住时得多交一笔钱。'],
'能放下工具的房间':['买房还能省下仓库租金？','有套临街的房子带储藏室。买下来让维修店存放工具，工友愿意补贴一笔钱。'],
'卖车以后，最后一班车就很要紧':['卖了车，住哪儿方便？','技校旁边有公寓出租，附近就有车站。买得起的房子在郊外，去车站得多走半小时。'],
'银行送来的晚餐':['明年改造码头，钱从哪儿来？','银行愿意放贷，投资人也愿意出钱入股。贷款要还本付息，新股东要参与决策。'],
'对岸亮了一整夜':['设备商想入股','邻港的无人码头已经能通宵卸货。设备商愿意出钱改造北汐码头，条件是让它成为股东。'],
'市民基金的空椅子':['要不要向新股东筹钱？','市里当初出资入股，周家的持股比例降了。现在公司要改造码头，银行愿意给保住岗位的企业优惠。'],
'收紧的信贷':['银行提高了贷款利率','银行看过公司的账后，提高了贷款利率。外地投资人也愿意出钱，但开价比原来低。'],
'还没装好的吊臂':['买新设备还是拆旧机？','厂家愿意用设备换股份。工程师说，拆一台旧吊机也能凑齐备件。'],
'谁先拿到下一个泊位？':['船东愿意出钱扩建','条件是他的船优先靠岸。银行也愿意少收利息，但要求公司保住本地岗位。'],
'压在标书下的旧合同':['外包还得付多少补偿？','林川当年代表工友签了集体合同。如果现在把装卸交给外地公司，就得给工人发补偿金。'],
'开标那天':['谁来改造码头？','船东明年验收。外地公司工期短，本地团队能留下更多工作。'],
'从旧车库推来的样机':['要不要用林川的样机？','林川和工友做出了样机。他们希望港口公司出钱试用，或者直接买下设计。'],
'原厂的钥匙':['设备厂商想接管装卸','厂家提出接管设备维修，条件是连码头装卸也得交给他们。'],
'留下几张工牌':['改造以后，谁来操作新设备？','工程师想提前培训本地工人。采购部建议把装卸交给提供无人设备的公司。'],
'标书上有林川的签名':['林川的合作社来投标了','三年前，林川和工友一起出钱买了维修设备。现在他们愿意少收一部分工程款，换取公司股份。'],
'老客户在等一个电话':['老船厂想续签维修合同','林川当年把客户介绍给了公司。几家船厂都要求半夜也能叫到维修工。'],
'海上等着一艘船':['今晚能签下长期合同吗？','验收就在今晚，临时租设备快，增设夜班能给本地人留下更多工作。'],
'潮水退得太快':['潮水退了，浮吊进不了港','现在只能靠本地工人赶工，或者按现有的装卸能力参加验收。'],
'邻港也在报价':['两座港口争租一台浮吊','邻港也想租这台浮吊。租金被抬高了，公司还可以考虑增设夜班。'],
'多出来的泊位':['运力够了，还要花钱吗？','按现有装卸能力，码头已经能通过验收。要不要趁现在招人或更新设备？'],
'船东改了见面地点':['改在海上验收','浮吊可以直接开到锚地。要工人加夜班，公司就得另外租船接送。'],
'邻港来收设备了':['租来的设备到期了','明天就验收，邻港今天来收设备。退租会降低装卸能力，续租又要加钱。'],
'船东要插队':['投资人要求优先卸货','当初出资的船东要兑现优先靠岸的约定。其他货主等不及，可能转去邻港。'],
'桌边要加一把椅子':['员工想进董事会','员工希望拿到股份，参与下一轮自动化改造的决策。周家也在考虑增持。'],
'银行先来敲门':['还完贷款，剩下的钱怎么用？','股东想增持，技术部想更新系统，两件事都要花公司的钱。'],
'只差几张选票':['周家能拿回控股权吗？','周家的股份已经不过半了。一名老股东愿意卖出股份，员工也想出资入股。'],
'下一班船去哪里':['先升级设备，还是让员工入股？','邻港又开始用新一代无人设备了。技术部想赶紧升级，员工希望有时间转岗。'],
'家里的那本账':['买回股份，还是多留点现金？','老股东愿意降价卖出股份。家里人希望增持，财务经理担心公司没钱周转。'],
'工会拿出了一份认购书':['工人想出钱买股份','工会提出，员工可以出资入股，但要有一名董事代表工人。技术部也想拿钱更新设备。']
};


Object.assign(situations,{
 '旧港的水泵又停了':['旧码头又进水了，谁来修泵？'],
 '工人宿舍要拍卖了':['旧宿舍还让工人住吗？'],
 '补贴没能留住租客':['补贴花完了，房租还在涨'],
 '河岸最后一块地':['河边的空地怎么用？'],
 '集装箱挤进了街道':['货箱堆上了街，附近居民要求搬走货箱']
});
const titles={
 '港企改签长工':'让公司跟仓库工人签长期合同','把钱换成临时生活费':'给工人发生活补贴','让租户合资翻修':'市里补贴租户翻修买房','给房东一个准信':'续签五年租约','工会 · 领头签集体合同':'代表工友签集体合同','工会 · 用津贴换一纸合同':'少拿津贴，保住夜班',
 '工会 · 争取大家轮流干':'代表工友争取轮班','工会 · 换成轮流值守':'代表工友争取轮班','工会 · 回码头替工友谈判':'回码头替工友谈判',
 '工会 · 开车接送工友':'代表工友谈拼车和夜班','试试现场考核':'参加领班考核','亮出技师证':'凭维修证竞聘领班','带一队人跑外运':'带队去邻港运货','签下个人责任书':'应聘抢修领班',
 '预支一笔签约金':'跟港口公司签约','拿房钱入股':'拿存款和工友合开维修店','签独家合同':'跟港口公司签独家合同','签长期派遣合同':'和公司签派遣合同','背上工具箱':'去技校学维修','用工牌换实习位':'回码头当带薪学徒','接下学徒工牌':'报名当带薪学徒',
 '认下原厂的培训费':'请厂家培训本地学徒','一次性出售地权':'把地卖给开发商','把客户交给港企':'把客户介绍给港口公司',
 '只用账上余款':'用公司的现金改造码头','分批自筹':'用公司的钱分批采购','接受联合增资':'引入新股东','接受加息':'按较高的利率贷款','签下保岗贷款':'承诺保留岗位，换低息贷款',
 '整包交还给厂家':'把装卸和维修都交给厂家','把名单和业务一起转出去':'把维修和装卸一起外包','改签外地总包':'把工程包给外地公司','赔钱保住原来的顺序':'赔偿船东，按原顺序卸货',
 '给新设备加一道保险':'花钱保养新设备','让员工带资入股':'向员工出售股份','回购家族股份':'公司出钱回购股份','溢价收购老股':'公司出高价回购股份','先不签，保留周转金':'暂不转让股份，留钱周转',
 '从账户划走首付':'用存款付首付','借款拿下这间房':'借钱凑首付','借款接下房子':'借钱买下这套房','租远一点':'租离码头远一点的房子','把订单交给老班组':'让老师傅带薪收徒'
};
function edit(x,n,p){
 let [title,raw]=situations[p.title]||[p.title];
 let body=typeof raw==='function'?raw(x):raw||p.body;
 const has=k=>x.promises?.includes(k);
 if(n===3){
  if(x.cap<124)body='船东只肯多等一个月。到时装卸能力还不够，主航线就会转去邻港。';
  body+='船东要求年运力至少 124 万吨，北汐目前是 '+x.cap+' 万吨。'
 }
 if(n===7){
   if(!p.choices.some(c=>c.id!=='rent')){
    title='继续长租，还是找人合租？';
    body='存款不够付首付。'+(x.lin?.claim?'旧债没还清，银行不肯再借钱。':'银行也没有批准凑首付的借款。')+'房东在等你答复。'
   }else if(p.body.includes('周转款。')&&!p.choices.some(c=>c.id==='advance'))body+='银行不肯再借钱，首付得全用存款。';
   if(p.choices.some(c=>c.id!=='rent'))body+='首付 '+x.price+' 万元，房贷要还 30 年。'
 }
 if(n===8&&p.body.includes('银行拒绝续贷'))body='北汐没能留住主航线，银行拒绝贷款。公司得另想办法筹钱改造码头。';
 if(n===9){
  if(has('hire'))body+='贷款时公司答应保留本地岗位，不能把装卸外包。';
  if(x.civic?.level===2)body+='公司一旦缺钱，投资人会要求更多股份。'
 }
 if(n===4&&p.title==='家里只剩一把车钥匙')body='码头天不亮就招工，有车方便赶早班。'+(x.training?'技校免学费，可上学这一年少挣的工钱怎么补？':'卖掉车能凑些学费，让你去技校学维修。');
 if(n===4&&has('care111')&&has('nightSchool'))body+='夜校有晚托班，上课时有人照看孩子。';
 if(n===10)body+='船东要求年运力至少 165 万吨，北汐目前是 '+x.cap+' 万吨。';
 if(n===11)body+=(x.debt?'公司今年还要偿还 '+x.debt+' 万元本息。':'')+'周家持股 '+x.share+'%，超过一半才能独自决定。';
 // The capacity roll has five possible values. Report only the feasibility of the contract.
 const outlook=(base,step=0)=>{
   const need=n===3?124:165;
   if(x.cap>=need&&base>=0)return '';
   if(x.cap+base+2*step<need)return '仍然达不到验收要求。';
   if(x.cap+base-2*step>=need)return '这样能通过验收。';
   return '能否通过验收还没把握。'
 };
 const choices=p.choices.map(o=>{
  const c=o.cost||{},tag=o.tag,id=o.id;
  let desc=o.desc,title=titles[o.title]||o.title;
  switch(id){
  case 'robot':
   desc=({vendor:'厂家包安装，但维修也归厂家。装卸提速，大批工人会失去工作。',generator:'无人码头能多卸货。医院新病房得晚些开，码头也要裁员。',closed111:'公司撤掉夜班，白天也没有足够的岗位留住这些工人。',upper111:'新码头能多装卸货物，原来的工人却有不少要失业。'})[tag]||'码头能多装卸货物，许多工人会失去工作。';break;
  case 'mixed':desc=({open:'市里花钱买图纸，电工能留下修机器。部分装卸工仍会失业。',care111:'市里出钱请人照看孩子。家长能上夜班，但部分岗位仍会被机器取代。',raised111:'市里和公司一起出改造费。能多卸些货，但一部分工人得另找工作。'})[tag]||o.desc.replace('港企','港口公司');break;
  case 'slow':desc=o.desc.replace('给老吊机延寿','继续用旧吊机').replace('港企','港口公司').replace('旧班组','老工人');break;
  case 'school':desc=o.title.includes('晚托')?'市里花钱请人看孩子。工人可以白天上班，晚上免费学维修。':o.title.includes('解约')?'市里付违约金，工人免费学维修，以后本地电工也能修吊机。':(tag==='crossCert'?'两座港口都承认这张维修证。':'')+(tag==='nightSchool'?'市里办免费夜校，白天还能接活。':'市里出钱办学。工人可以免费学维修，但上课那年收入会少。');break;
  case 'crew':desc=tag==='locked'?'公司付培训费，学徒能领工资。维修仍归厂家，这次还得等。':p.title==='两座港口，一间车间'?'公司出钱带本地学徒。邻港的学徒进不来，订单也会减少。':'公司给学徒发工资，工人能边干边学。公司得多花一笔钱。';break;
  case 'grant':desc=p.title==='带孩子去上课？'?'补贴直接发到家里。学费和托儿费都得自己出。':p.title==='旧港的水泵又停了'?'市里出钱补偿住户，外地工人来修水泵。本地工人没有机会当学徒。':'市里给受影响的家庭发钱，先解决眼下的开销。以后学维修得自费。';break;
  case 'housing':desc=o.title.includes('合资')?'租户凑钱翻修旧楼，市里补贴一部分。愿意买下房子的住户可以少交首付。':'市里出钱补贴，工人买房能少付首付。市里修码头的钱就少了。';break;
  case 'market':desc='市里马上能拿到卖地款。附近房价会上涨，工人买房要多付首付。';break;
  case 'yard':desc='码头能多装卸一些货，也会多招人。'+(p.choices.some(c=>c.id==='market')?'市里的收入比卖地少。':'附近能给工人住的房子就少了。');break;
  case 'rail':desc='市里出钱接通铁路，码头运力能大幅提高。'+outlook(20,3);break;
  case 'private':desc=tag==='specialists'?'公司出钱租房，招技术工人扩建码头。其他家庭得等下一批房。':tag==='bypass'?'公司花钱租设备，码头能多卸货，但一部分本地工人会失业。':'公司付租金。能多卸一些货，增幅比修铁路小。'+outlook(10,2);break;
  case 'wait':if(x.cap<124)desc='市里出钱保住一批维修岗位。船东会把主航线交给邻港。';break;
  case 'work':if(x.apprentice||tag==='tools111')desc='今年领学徒工资，收入低一些。学完能拿维修证。'+(tag==='tools111'?'师傅还愿意介绍老客户。':'');break;
  case 'learn':desc=(tag==='noCar111'?'卖车能补贴家用，以后去邻港得多换一趟车。':'')+(has('nightSchool')?'去夜校免费考维修证，白天还能接活。':(x.training?'市里免学费。':'学费自己出。')+'花一年考维修证，这一年少挣工钱。');break;
  case 'away':desc=(c.cash>0?'这趟有补贴。':'路费自己出。')+'邻港也在换机器，干完这一批未必还有活。';break;
  case 'union':desc=(has('organize')?'工友补贴一部分误工费。':'')+'今年少挣些钱，换来夜班和外包补偿。大选时，工会会公开支持一个党。';break;
  case 'lead':desc=(x.skill?'你有维修证，应聘更有把握。':'当上领班能多挣钱，落选可能只能打零工。')+'公司会撤掉夜班。';break;
  case 'route':desc=(x.skill&&has('crossCert')?'邻港也认你的维修证，能多领一笔津贴。':'去邻港带队挣钱。')+'北汐会取消夜班，码头缺了熟手，能卸的货也少了。';break;
  case 'bonus':desc='公司现在给你一笔签约金，不用还。明年即使有稳定工作，工资也会比平时低一档。';break;
  case 'repair':desc=o.title.includes('原型机')?'先垫钱做样机。公司以后可能出钱买设计。':tag==='tender111'?'先交设备押金。以后投标时可以少收一部分工程款，换取股份。':'先出钱租店、买工具，凑首付更难。以后接到订单，你也能分钱。';break;
  case 'overtime':if(p.title==='夜班的维修单')title='只接这批夜间维修';else if(p.title==='师傅的最后一本通讯录')title='只做完师傅手里的活';desc='不用拿存款出来。干完这批活，下个月有没有工作还说不准。';break;
  case 'advance':desc='少动用一些存款。除了每月还房贷，2038 年还得一次还清这笔借款和利息。';break;
  case 'buy':desc=(c.cash>0&&x.coop?'工友会补贴一点。':'')+'不用另借钱凑首付，但要按月还贷，家里能应急的钱也少了。';break;
  case 'rent':desc=tag==='shared'?'入住时免交互助费。住得远，接下来四年通勤会多花钱。':(tag==='near111'?'入住要多花点钱，以后去邻港上班能省车费。':c.cash<0?'入住得多交一笔钱。':c.cash>0?'帮忙照看楼院，可以少交一笔钱。':'交一笔互助费。')+'五年内租金不涨，买房再等等。';break;
  case 'sell':desc='投资款归公司，周家持股比例下降。'+(tag==='berth111'?'以后这位船东的船优先靠岸。':'新股东也要参与决策。');break;
  case 'loan':desc=(o.desc.includes('削减额度')?'银行降低了额度，还要加息。':'')+(tag==='hire'?'承诺保留本地岗位，能少付些利息。明年不能外包。':'周家不用让出股份。')+'公司在 2038 年还本付息。';break;
  case 'save':desc=(tag==='lease111'?'先付租金，验收前再决定是否续租。':c.cap<0?'不用借钱，但码头运力会下降。':'不贷款，也不引入新股东。')+'明年不够钱改造码头，周家可能要让出股份。';break;
  case 'out':desc='改造快，许多本地工人会失业。'+(x.union?'按集体合同，公司还得付一笔补偿金。':'工人没签集体合同，拿不到外包补偿。');break;
  case 'in':desc=o.title.includes('买断')?'公司买下林川的设计，自己改造。林家能拿买断费，合作社拿不到这次维修订单。':o.title.includes('维修站')?'公司能省下招揽客户的开支，多留一批本地工人，但要多付夜班工资。':tag==='upgrade'?'公司多花钱买设备，能更快提高运力。留下的岗位比重开维修站少。':o.title.includes('技校')?'和技校分担费用，能多留些岗位，运力提升较慢。':'公司出钱买设备，保留本地技术岗位，改造需要时间。';if(has('open'))desc+='市里当年买了图纸，能省下授权费。';break;
  case 'local':desc=c.share<0?'工友少收工程款，换取公司 3% 的股份。周家持股比例也会下降。':tag==='patent'?'公司出钱试用样机。林川的合作社能拿到订单，以后更有机会把生意做大。':o.title.includes('一笔维修单')?'公司只付维修费，暂时不用样机。林川和工友能先靠这笔订单挣钱。':'多招本地人，改造慢一些。'+(x.coop?'林川的合作社也能分到工程款。':'林川也有机会多挣一笔钱。');break;
  case 'rentgear':desc='租金贵，运力提升快，不用另外招人。'+outlook(22+(c.cap||0),3);break;
  case 'hire':desc=(o.title==='派船接工人'?'公司还得付船费。':'')+'多招人上夜班，工资开支增加，运力提升得慢些。'+outlook(10+(c.cap||0),2);break;
  case 'hold':desc=c.cap<0?(has('berth111')?'公司赔偿船东，不能再优先安排他的船。':'退还临时设备，省下续租的钱。')+'验收时的运力会下降。'+outlook(c.cap):c.bank<0?'公司出钱维护设备，今年运力不变。'+(has('upgrade')?'现有设备已升级，重复投入不会再增加订单。':'以后更有把握留住客户。'):'省下赶工费。'+(x.cap>=165?'现在就能通过验收。':'达不到要求，只能接短期订单。');break;
  case 'workers':desc=(c.bank>120?'员工出钱买股份，公司多一笔周转金。':'员工能参与决策，码头也会多招人。')+'周家的持股比例下降。';break;
  case 'reserve':desc=c.bank<0?'周家保留股份，公司出钱升级设备。'+(has('upgrade')?'设备已经升级过，再投入也不会增加订单。':'以后更有把握留住客户。'):'公司留钱周转，周家的持股比例不变，员工也拿不到新股份。';break;
  case 'buyback':desc='公司出钱回购其他股东的股份。'+(x.share<=50?(x.share+4+(c.share||0)>50?'周家能重新控股。':'买完后周家持股仍不过半。'):'周家持股比例上升。')+'公司可能因此透支。';break;
  }
  if(n===8&&id==='sell'&&o.title.includes('换设备'))desc='公司能拿到新机器和少量现金，周家要让出一部分股份。';
  return {...o,title:title.replace('港企','港口公司'),desc}
 });
 return {...p,pic:n<4&&p.pic===10?8:p.pic,title,body,choices}
}
module.exports={edit,situations};


load["./copy14.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// Experimental module. V and K are in 10,000 game yuan. K is a demand scale,
// not a cash flow or a ceiling. All constants are game-design assumptions.
const cases={
 shop:{off:true},base:{},capacity:{market:1},rival:{market:1,competition:1},
 protected:{market:1,competition:1,funding:'raise',protect:true},
 boot:{market:1,competition:1,funding:'self'},
 full:{market:1,competition:1,funding:'raise'},
 small:{market:.5,competition:1,funding:'raise'},
 large:{market:2,competition:1,funding:'raise'},
 mild:{market:1,competition:.5,funding:'raise'},
 tough:{market:1,competition:1.5,funding:'raise'}
};
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const m=x=>Math.round(x*100)/100;
function fund(v,ratio,investment){
 const post=m(v+investment);
 const diluted=ratio*v/post;
 if(!(investment>0&&diluted>0&&diluted<ratio&&Math.abs(v*ratio-post*diluted)<1e-6))throw Error('dilution');
 return {post,diluted};
}
function grow(s,{v,x,t,ai,rival,lead,contractor,patent,quality,roll,year}){
 const cfg=s.cfg;
 // Previously existing random streams, including bankruptcy and acquisition, stay aligned.
 const scope=.75+.50*s.reach;
 const demand=.55*clamp(x.cargo/150,.22,1.8)+.20*clamp(x.spend/100,.35,1.6)+.25;
 const size=600*cfg.market*scope*demand*(1+.18*contractor+.45*patent+.25*ai+.14*s.rounds);
 const load=v/(size+v);
 const pressure=clamp(.27+.5*rival+.52*lead+.14*load+.22*t-.12*contractor-.10*patent
                         +.18*(roll(50)-.5),0,1.5)*(cfg.competition||0);
 const hazard=clamp(.065+.02*t+.033*pressure,0,.4);
 const u=roll(11),boost=roll(13);
 const big=clamp(.24+quality+.13*ai-.083*pressure,hazard,.9);
 s.capacity=size;s.pressure=pressure;
 if(u<hazard)return 0;
 // Positive orders fade as demand saturates. Existing customers still churn.
 if(u>=big)return Math.max(.01,m(v*(.74+.44*boost)*Math.exp(-.044*pressure-.070*load)));
 let execution=1;
 if(cfg.funding&&s.rounds<3&&v>=[25,100,300][s.rounds]&&year-s.last>=2){
   // A large order requires working capital. Below the threshold the firm can self-fund.
   const access=clamp(.60+.12*contractor+.10*patent-.36*t-.19*pressure-.20*load,.08,.92);
   if(cfg.funding==='raise'&&roll(51)<access){
      const investment=m(v*(.18+.17*roll(52)));
      const {post,diluted}=fund(v,s.share,investment);
      // Diagnostic only. Other founders surrender some of their share to keep Lin at
      // 40%. External investors still get the same allocation. Check feasibility.
      s.team=(s.team??1)*v/post;
      s.share=cfg.protect?.40:diluted;
      if(s.share>s.team+1e-8)throw Error('founder pool exhausted');
      s.rounds++;s.last=year;s.raised=m(s.raised+investment);
      v=post; // proceeds stay with the company; never credit household cash
   }else execution=.42;
 }
 const scale=1/(1+(v/size)**1.25);
 const growth=(.90+1.10*boost)*scale*execution;
 return Math.max(.01,m(v*(1+growth)*Math.exp(-.044*pressure-.070*load)));
}
module.exports={cases,grow,fund};

load["./venture.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// Holdings in percentage points of total equity. A purchase always has a seller.
// Profit sharing buys existing Zhou shares. It never credits Lin's private stake.
const round=n=>Math.round(n*100)/100;
function record(b,y,kind,before,after,paid=0){
 if(before===after)return;
 b.staffLog.push({y,kind,before,after,paid});
}
function annual(b,x,z,firm,y,draw,union){
 if(x.failed||x.share<=0||x.bank<=250||x.profit<=0||firm<=0)return;
 const pact=b.staffPlan===2;
 // With no standing mandate an agreement needs both the board and the workforce.
 const negotiated=.034+.061*(+!!union)+.038*(b.employees>0)+.023*(y>=2051);
 if(!pact&&!(b.bargainUntil>=y)){
  if(draw>=negotiated)return;
  b.bargainUntil=y+4;
 }
 const limit=Math.min(pact?6:5,x.share+b.employees)-b.employees;
 if(limit<.001)return;
 const funds=Math.min(x.bank-250,x.profit*(pact?.10:.08));
 const paid=Math.floor(100*Math.min(funds,firm*Math.min(limit,pact?1:1.6)/100))/100;
 if(paid<=0)return;
 const start=b.employees,shares=100*paid/firm;
 b.employees+=shares;x.share-=shares;
 // Cash put into the employee trust by the company is paid to the selling family.
 x.bank=round(x.bank-paid);z.cash=round(z.cash+paid);
 record(b,y,pact?'fund':b.bargainUntil===y+4?'talk':'follow',start,b.employees,paid);
}
function revise(x,n,p,act,terms){
 const opts=p.choices,has=id=>opts.some(c=>c.id===id);
 if(n===4&&!has('learn')&&!x.apprentice){
  opts.push(act('learn','去技校考维修证',(x.training?'市里免学费。':'得自己交学费。')+'上学这一年少挣钱，以后有机会做技术工。'));
 }
 if(n===6){
  const c=opts.find(o=>o.id==='repair');
  if(!c)throw Error('Missing cooperative');
  const original=c.desc;
  c.title='入股维修店，准备开公司';
  c.desc='先开店，等到大单再办公司。要垫钱、少接工，还得用家里的钱担保。融资会让出股份。';
  opts.push({...c,shop16:true,title:'入股维修店，只接维修活',desc:'和工友一起出钱，靠维修订单分成。不开新公司，设备要更新，关门时还得结清欠款。'});
  p.fine=original+' 两条路都算入股合作社。另开公司要在 2049 年底前有维修证、稳定的工作和至少 6 万元现金，还要还清重组债务、等到订单。';
 }
 // Non-interactive alternatives are kept separately to preserve choice IDs,
 // the noise draws of the agent, and all prior working save codes.
 const held=p.unavailable16=[];
 const lock=(id,title,reason)=>held.push({id,title,reason});
 const promised=k=>x.promises.includes(k);
 if(n===1&&promised('vendor')&&!has('grant'))
  lock('grant','直接给工人发安置费','去年签了独家维修合同。这次必须先决定让厂家培训，还是解约。');
 if(n===2&&!has('housing')&&x.fund<300)
  lock('housing','把旧楼改成平价公寓','市财政余额不到 300 万元，眼下要先筹钱发工资。');
 if(n===2&&!has('market')&&x.law===2&&has('housing')&&has('yard'))
  lock('market','卖地给开发商','市里入股后，这块地交给股东会讨论。今天只能表决建宿舍或扩堆场。');
 if(n===4&&!x.apprentice)
  lock('apprentice','当带薪学徒',x.training?'2028 年，市长把钱用在技校。读技校免学费，港口公司没开带薪学徒班。':'2028 年，市长选择发补贴，港口公司没开带薪学徒班。');
 if(n===7){
  const gap=round(x.price-x.cash),needed=Math.ceil(x.price+3-x.cash);
  if(!has('buy'))lock('buy','用存款付首付','首付要 '+x.price+' 万元，'+(x.cash<0?'家里还欠 '+round(-x.cash)+' 万元。':'现在只有 '+round(x.cash)+' 万元，还差 '+gap+' 万元。'));
  if(!has('advance')){
   const why=needed<=0?'付完首付还有至少 3 万元。银行只给应急钱不够的家庭提供周转款。':
    x.lin.claim?'上次重组后的欠款还没还清，银行不再放款。':x.lin.board?'林家还在借住，银行暂时不批周转款。':
    x.cash< -1?'林家的账户已透支超过 1 万元，银行暂停了这笔贷款。':
    x.price+3-x.cash>terms.limit?'付首付、留出应急钱还要借 '+needed+' 万元。按现在的工作和银行条件，最多能借 '+terms.limit+' 万元。':
    '外地总行提高了要求。林川工作不稳定、没有维修证，手头还差两万多元才够首付。';
   lock('advance','借周转款买房',why);
  }
 }
 if(n===8&&!has('loan')&&x.civic.level===2&&x.bank<150&&!x.contract)
  lock('loan','向银行借改造款','2030 年没能留住主航线，公司现金不足 150 万元。银行现在不肯续贷。');
 if(n===9){
  if(!has('out')&&promised('hire'))lock('out','把装卸交给外地公司','2035 年公司用保留本地岗位的承诺换了低息贷款。今年不能把装卸外包。');
  if(!x.coop)lock('local','把维修订单交给林川的合作社',x.exclusive?'2033 年林川签了个人合同，没有和工友开店，合作社没能成立。':'2033 年林川选择接活挣钱，没有和工友一起开店。');
  else if(!x.skill&&!promised('tender111')&&!opts.some(o=>o.tag==='patent'))lock('patent','和合作社试制新设备','林川还没拿到维修证，合作社能接维修单，不能参加联合试验。');
 }
 if(n===10&&!has('rentgear')&&p.choices.length===2)
  lock('rentgear','紧急租用浮吊','退潮后水太浅，浮吊进不了港。');
 if(n===7&&!has('buy')&&!has('advance')){
  p.body='今年还买不起房。先选个住处，以后攒够首付还有机会再买。';
 }
 if(n===9)for(const o of opts){
  if(o.id==='local'&&o.cost.share<0)o.desc='合作社少收一部分工程款，换得港企 '+(-o.cost.share)+'% 的股份。算入员工持股，林家不能单独卖掉。';
 }
 if(n===11){
  let buy=opts.find(c=>c.id==='buyback');
  if(!buy){buy=act('buyback','买回其他股东手里的股份','');opts.push(buy)}
  const base=4+(buy.cost.share||0);
  const pts=Math.max(base,Math.min(7,51-x.share));
  buy.cost={...buy.cost,share:pts-4,bank:(buy.cost.bank||0)-90*(pts-base)};
  buy.title='动用公司现金回购股份';
  buy.desc='周家持股从 '+x.share+'% 增至 '+(x.share+pts)+'%，'+(x.share+pts>50?'能单独表决。':'仍不能单独表决。')+'公司可能因此透支。';
  for(const o of opts)if(o.id==='workers'){
   const paid=o.cost.bank>120;
   o.desc='周家让出 '+(4-(o.cost.share||0))+' 个百分点。'+(paid?'员工出钱认购，公司能多留一笔周转金。':'公司出钱增设岗位，周家不收钱。')+'员工能分到股息。'
  }
 }
 if(opts.length>4)throw Error('Too many options at '+n);
 return p
}
function unavailableLoans(x,opts){
 const disabled=[];
 const has=id=>opts.some(c=>c.id===id);
 const why=x.lin.owner?null:x.track[7]==='rent'?'今年选了租房，家里没有房贷。':'现在名下没有房子，也没有房贷。';
 if(!has('pay'))disabled.push({id:'pay',title:'拿一笔积蓄提前还贷',reason:why||(x.lin.principal<6?'贷款余额太少，银行不受理这笔提前还款。':'扣掉周转款并留足 3 万元应急后，按银行规定，能提前还的本金不到 3 万元。')});
 if(!has('defer'))disabled.push({id:'defer',title:'申请四年只付利息',reason:why||'按家里的存款和借款计算，银行认为林家有能力提前还款，不批准延期。'});
 return disabled
}
module.exports={record,annual,revise,unavailableLoans};

load["./ownership16.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// BX22. Money in 万. Only transfers between the two real accounts are recorded.
const m=x=>Math.round(x*100)/100,cl=(a,l=0,h=1)=>Math.max(l,Math.min(h,a));
const civil=d=>(d>=9&&d<=11)||(d>=28&&d<=30);
const roles=[9,10,11,28,29,30],wages=[6.45,6.2,6.55,5.62,6.62,6.03];
const why=['通过市政府招录','通过教师招聘','通过招录和警务培训','通过社区服务培训','有技术背景并通过安全培训','通过图书馆招聘'];
function profile(k,r){
 // Separate random addresses, retained for the whole story. No mutually exclusive personas.
 const u=n=>r(k.j,1700+n);
 k.autonomy=1-r(k.j,1605);k.bond=u(1);k.enterprise=u(2);k.freedom=u(3);
 k.estranged=k.bond<.03;k.selfFund=k.autonomy>=.92;
 k.assistance=0;k.aid22=[];k.helpJob=0;k.helpShop=0;k.helpHome=0;
 k.homeWhy='';k.homeAttempt=null;k.helpScale=k.estranged||k.selfFund?0:(1-.62*k.autonomy)*(.56+.44*k.bond);
 k.independent=k.selfFund;
 if(k.estranged){k.succession=false;k.access=Math.min(.04,k.access)}
}
function publicOffers(k,q,u,offer,stress,loyalty){
 if(!k.degree)return;
 const a=k.aim,last=k.role,old=civil(last),pro=k.degree>=2,hum=k.major===3;
 const rand=b=>q.pubDraw(k.j,1750+(q.y-2052)*20+b);
 const budget=cl((1-.56*stress)*(q.x.fund<0?.65:1),.2,1);
 const eligible=d=>d===28||d===11||d===29&&(k.major===1||k.trained)||pro&&(d===9||d===10||d===30);
 const fit=d=>d===10?(hum?1.55:k.major===1?.4:0):d===29?1.25*(a===0)+.65*(k.major===1):
  d===30?1.0*hum+.8*(a===5):d===28?.8*(a===2):d===9?.65*(k.major===2||k.major===4):.26*(a===4);
 const submit=(i,stay)=>{
  const d=roles[i],pay=wages[i]+.65*(rand(7+i)-.5)+.12*Math.min(4,stay?k.tenure:0);
  offer(d,pay,4.45*(a===2)+1.2*(a===4)+fit(d),1,why[i],rand(13+i))
 };
 if(old&&u(38)<.968-.07*stress){submit(roles.indexOf(last),true);return}
 const apply=cl(.23+.65*(a===2)+.32*(a===4)+.15*(last<2)-.12*(last===6)-.12*loyalty);
 if(u(44)>=apply)return;
 // Independent annual openings. Split the recruitment intensity across eligible jobs.
 const count=pro?((k.major===1||k.trained)?6:5):((k.major===1||k.trained)?3:2);
 const pool=(pro?.13:.105)*(.6+.8*k.ability)*budget*(1+.5*(a===2));
 for(let i=0;i<6;i++){
  const d=roles[i];if(d===last||!eligible(d))continue;
  if((d===11||d===28||d===29)&&rand(i)<.18-.14*k.ability)continue;
  const chance=cl(pool*(1+.24*fit(d))/count*(q.tech23?1-q.tech23.office*([9,30].includes(d)?.30:.05):1),.001,.20);
  if(rand(i)<chance+(d===11||d===28||d===29?.18-.14*k.ability:0))submit(i,false);
 }
}
function offer22(k,q,kind,cost){
 const home=kind==='home',shop=kind==='shop';
 const f=q.parents[k.j],cash=k.j===0?q.sCash:f.cash;
 const reserve=m(6+Math.max(0,f?.cost||0)+(k.j===2?q.pledge||0:0));
 const spare=f&&(f.board||f.claim>0||f.unmet>0)?0:Math.max(0,cash-reserve);
 const limit=home?.72*cost:shop?.6*cost:Math.min(.95,cost*.24);
 const offered=m(Math.min(spare*(.14+.24*k.bond),limit)*(q.noGifts?0:q.giftScale));
 const why=q.noGifts?'off':spare<.01||offered<=0?'short':k.estranged?'apart':k.selfFund?'refused':'paid';
 const amount=why==='paid'?Math.min(offered,Math.max(.01,m(offered*k.helpScale))):0;
 return {year:q.y,kind,amount,offered:k.estranged?0:offered,why,prior:cash,reserve};
}
function give(k,q,a){
 const f=q.parents[k.j],prior=k.j===0?q.sCash:f.cash;
 if(a.amount>0){
  if(prior!==a.prior||a.amount>prior-a.reserve+.001||a.amount>a.offered||k.selfFund||k.estranged||q.noGifts)throw Error('transfer limit');
  const after=m(prior-a.amount),before=k.cash;
  if(k.j===0){q.sCash=after;q.shen=m(after+q.fixed)}else f.cash=after;
  k.cash=m(k.cash+a.amount);
  if(Math.abs(after+k.cash-prior-before)>.001)throw Error('family transfer');
  k.assistance=m(k.assistance+a.amount);
  if(a.kind==='job')k.helpJob=m(k.helpJob+a.amount);
  if(a.kind==='shop')k.helpShop=m(k.helpShop+a.amount);
  if(a.kind==='home')k.helpHome=m(k.helpHome+a.amount);
  a.after=after;
 }
 if(k.years)k.aid22.push(a);
 return a.amount
}
function terms(k,q,half){
 const price=m(q.x.home*half),rate=.032+.034*q.t,unit=rate/(1-(1+rate)**-30);
 const min=m(price*(.25+.12*q.t)),income=k.wage+k.passive,cap=Math.floor(.35*income*100+1e-8)/100;
 const principal=Math.max(0,Math.min(m(price-min),Math.floor(cap/unit*100)/100));
 const down=m(price-principal),annual=m(principal*unit);
 const offer=offer22(k,q,'home',down);
 const reserve=m(3.5+(k.biz>0?5*k.enterprise:0));
 const liquid=m(k.cash+offer.amount);
 let reason='';
 if(k.lastSale&&q.y-k.lastSale<3)reason='wait';
 else if(liquid<min+3.5)reason='cash';
 else if(liquid<down+3.5)reason='income';
 else if(k.stable<2&&principal>0)reason='unstable';
 else if(liquid<down+reserve)reason='shop';
 if(annual>cap+.001||principal<0||down<min-.001)throw Error('mortgage');
 return {price,min,down,principal,annual,rate,cap,offer,reason,reserve}
}
function buy(pair,q,half,roll,addr){
 const termsList=pair.map(a=>terms(a,q,half));
 const blocked=termsList.find(t=>t.reason);
 const freedom=pair.reduce((s,k)=>s+k.freedom,0)/pair.length;
 const anchored=pair.some(k=>k.born),p0=.35+.11*anchored+.09*pair[0].prefer;
 const p=p0-(anchored?.12:.23)*freedom;
 const reason=blocked?.reason||(roll>=p?(roll<p0?'move':'later'):'');
 for(let i=0;i<pair.length;i++){
  const a=pair[i],v=termsList[i];a.homeWhy=blocked&&!v.reason?'partner':reason;
  if(a.years)a.homeAttempt={y:q.y,...v,reason:a.homeWhy};
  if(reason)continue;
  give(a,q,v.offer);
  a.half=half;a.cash=m(a.cash-v.down);a.loan18=v.principal;a.purchase=q.y;a.rate18=v.rate;a.due18=v.annual;
  if(a.cash<v.reserve-.001)throw Error('cash reserve');
  addr(a,q.y,pair.length===2?'两人共同买房':a.lastSale?'重新买房':v.principal?'贷款买房':'全款买房');
 }
 return !reason
}
module.exports={profile,offer22,give,buy,publicOffers,civil};

load["./family22.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// BX25. A household considers the fees of a whole course before accepting a place.
// Only a selected retry costs money. It costs a year when the route takes a year.
const m=v=>Math.round(v*100)/100,c=(v,l=0,h=1)=>Math.max(l,Math.min(v,h));
const titles=['未升学','机电与自动化','商务与金融','师范与公共管理','法律','医学','音乐与美术','物流与服务','计算机与数据科学','人文与基础研究','体育','烹饪','美发','养老护理','木工','电气安装与维修','工艺设计'];
const extra=[0,0,.35,0,1.1,2.3,1.8,0,.45,.6,.35,0,0,0,0,0,0];
const voc=[1,7,11,12,13,14,15,16],uni=[1,2,3,4,5,6,8,9,10];
const names=['','复读','民办院校补录','艺术院校加试','海外预科','职校补录'];
const risk=[0,-.04,.38,.09,.28,.05,.30,.40,.25,.19,.04,.065,.028,.018,.056,.03,.20];
const moneyWait=[0,0,.35,.15,.86,1,.95,0,.28,.88,.25,0,0,0,0,0,0];
const draws=(k,r,n)=>r(k.j,2048*104+n);
const isVoc=f=>f===7||f>=11;
const gig=d=>d===37||d===38;
const unstable=d=>d<2||gig(d);
function prepare(k,r){
 const v=n=>draws(k,r,n);
 // Preference, insistence, willingness to borrow from parents, and family influence
 // use distinct coordinates. Refusing living-cost transfers does not cancel tuition.
 if(!k.arts&&k.wish!==6&&k.wish!==10&&v(0)<(.187+.17*(k.aim===0)+.07*(k.aim===4))){
  k.wish=11+Math.min(4,Math.floor(v(1)*5));
 }
 k.insist=c(.28+.26*k.autonomy+.22*k.fieldSkill+.55*(v(2)-.5)+.1*k.drive);
 k.acceptSchool=c(.68-.26*k.autonomy+.18*k.bond+.52*(v(3)-.5));
 k.retryInterest=c(.14+.55*k.insist+.30*k.drive+.18*(v(4)-.5));
 k.sponsor=c(.37+.38*k.bond+.18*k.cushion+.32*(v(5)-.5));
 k.learn24=true;k.gigYears=0;k.delay=0;k.retry=0;k.retryFee=0;
 k.firstAdmit=false;k.offered24=false;k.denied24='';k.support24=0;k.second24='';k.got24=false;
 k.intake24=0;k.taste24=0;k.signal24=false;
}
// An admission to an institution does not guarantee a place on a selective course.
function decide(k,r,q,opt,avail,tuition,aid,schools,work){
 const u=n=>draws(k,r,n),wish=k.wish;
 const open=d=>(d===1?voc:uni).includes(wish);
 const cap=(d,f)=>m(Math.max(0,tuition[d]+extra[f]-aid));
 const talk=k.aiEntry,port=q.ai;
 const exposure=f=>risk[f]*(f===1||f===7?port:talk);
 let affordable=false,subjectMiss=false,admit=null,backup=null;
 for(let d=1;d<=3;d++){
  if(open(d)&&cap(d,wish)<=avail+.0001)affordable=true;
  const school=schools[d];if(!school)continue;
  const easy=avail>=cap(d,wish)-.0001;
  if(open(d)&&easy){

   const cutoff=[4,5,6,8,10].includes(wish)?.59:.84;
   if(u(8+d)<c(cutoff+.34*k.fieldSkill+.16*(k.ability-.5)+.065*k.drive,.24,.99)){
    const rank=school.rank+.045*k.fieldSkill-.06*extra[wish]/Math.max(1,avail);
    if(!admit||rank>admit.rank)admit={d,id:wish,rank};
   }else subjectMiss=true;
  }
  for(const f of d===1?voc:uni){
   if(f===wish||cap(d,f)>avail+.0001)continue;
   if([4,5,6,10].includes(f)&&u(40+f)>.15+.14*k.ability)continue;
   const skill=u(20+f),fit=(k.aim===0&&[1,8,14,15].includes(f)||k.aim===1&&[2,11,12].includes(f)||k.aim===2&&[3,13].includes(f)||k.aim===5&&f===9);
   const familiarity=f===16&&wish===6||f===13&&wish===5||f===15&&wish===1||f===3&&wish===4;
   const weight=.43*skill+.17*fit+.35*familiarity+.25*(f===2&&k.succession)+.08*(f===1||f===3)+.09*(d===1&&k.raw<12)-.12*moneyWait[f]*(1-k.cushion);
   const score=school.rank+.56*(weight-.32)-.42*exposure(f)+NorthJobs.boost(k,d,f);
   if(!backup||score>backup.score)backup={d,id:f,score,rank:school.rank}
  }
 }
 const direct=!!admit;k.firstAdmit=direct;
 let pick=backup&&backup.rank+.055>=work?backup:null;
 let reason='';
 if(direct){
  const cash=cap(admit.d,wish);
  const buffer=c((avail-cash)/18);
  const urgent=pick&&pick.d===1&&admit.d>1&&u(60)<(.60+.25*moneyWait[wish])*(1-buffer)*(1-k.insist);
  const duty=pick?.id===2&&k.succession&&u(61)<.56*(1-k.autonomy)*k.bond;
  const strategic=pick&&exposure(wish)-exposure(pick.id)>.07&&
     u(62)<(exposure(wish)-exposure(pick.id))*(1.12-.88*k.insist);
  const now=admit.rank+.11+.16*k.insist<work;
  if(now&&!pick){reason='work'}
  else if(urgent)reason='wait';
  else if(duty)reason='family';
  else if(strategic){reason='signal';k.signal24=true}
  else {pick=admit;reason='interest'}
 }else{
  k.denied24=!affordable?'cost':subjectMiss?'subject':'miss';
  reason=k.denied24;
 }
 // Freeze the first-round offer and fallback before any second-round random draws.
 k.first24=pick?.id||0;k.firstSchool24=pick?.d||0;
 if(!direct&&affordable&&!opt.noRescue24){
  const protect=pick?cap(pick.d,pick.id):0;
  let best=null,finance=false,approval=false;
  // route, school, non-refundable course/application cost, tuition premium, success chance, delay
  const routes=isVoc(wish)?[[5,1,.22,.35,.58+.28*k.fieldSkill,0]]:
   [[1,2,1.85,0,.12+.38*k.ability+.23*k.drive+.13*k.fieldSkill,1],
    [2,2,.32,6.8,.47+.26*k.ability+.13*k.fieldSkill,0],
    [4,3,5.6,0,.57+.17*k.ability+.12*k.drive,1]];
  if(wish===6)routes.push([3,2,.76,3.8,.16+.71*k.fieldSkill+.04*k.drive,0]);
  if(wish===1)routes.push([5,1,.22,.35,.58+.28*k.fieldSkill,0]);
  for(const [a,d,fee,premium,prob,delay] of routes){
   const bill=m(cap(d,wish)+premium);
   const all=m(fee+Math.max(protect,bill));
   if(all>avail+.0001)continue;
   finance=true;
   const margin=c((avail-all)/18);
   if(k.estranged||opt.noSponsor24||k.sponsor+.19*margin<.38+.16*u(70+a))continue;
   approval=true;
   const score=prob+.13*(a===3)+.08*(a===4&&k.cushion>.75)-.28*delay*(1-k.drive)-.28*all/Math.max(1,avail)+.33*u(78+a);
   if(!best||score>best.score)best={score,a,d,fee,premium,prob,delay,bill};
  }
  if(!best)k.second24=finance?(k.estranged?'apart':'declined'):'short';
  else{
   k.offered24=approval;k.plan24=best.a;
   if(k.acceptSchool<.20+.13*u(90))k.second24='refused';
   else if(k.retryInterest<.28+.18*best.delay+.22*u(91))k.second24='direct';
   else{
    k.retry=best.a;k.retryFee=best.fee;k.delay=best.delay;
    k.got24=u(100+best.a)<c(best.prob,.1,.97);
    k.second24=k.got24?'accepted':'failed';
    if(k.got24)pick={d:best.d,id:wish,extra:best.premium};
    k.support24=m(best.fee+(k.got24?best.premium:0));
   }
  }
 }
 k.reason24=reason;
 const id=pick?.id||0,d=pick?.d||0;
 k.intake24=d?2052+k.delay:0;
 const surcharge=m(extra[id]+(pick?.extra||0));
 return {d,program:{id,surcharge,signal:k.signal24,noSignal:wish,financial:reason==='wait'||reason==='cost',ideal:wish,slack:avail-cap(d,id)}}
}
const tradeJobs=['厨师','理发师','养老护理员','木匠','电工','出租车司机','外卖和快递配送员','工艺设计师'];
// Observations are filled from identical draws with and without the direct penalty.
function employment(k,q,market,stress,offer,missed){
 const last=k.role,y=q.y;
 const u=n=>draws(k,q.pubDraw,160+(y-2052)*18+n);
 if(k.degree&&k.major>=11&&k.major<=16){
  const j=k.major-11,d=j===5?39:32+j,keep=last===d;
  const odds=c([.65,.62,.75,.61,.72,.54][j]+.10*(k.ability-.5)+.09*(k.fieldSkill-.5)+
   (keep?.33:0)+market*(j===2?.35:1)-.10*stress,.16,.986);
  const p=odds-q.tech23.office*[.073,.028,.016,.06,.035,.28][j]*(1-.30*k.digital);
  if(u(0)<p){
   const pay=([5.7,5.35,5.8,6.1,6.45,5.3][j]+.18*Math.min(6,k.tenure)*keep+1.12*(u(1)-.5))*(1-.33*(odds-p));
   offer(d,pay,1.32+.69*(k.major===k.wish),.55,'在职校学过这门手艺',u(2));
  }else if(u(0)<odds)missed(d);
 }
 // Access is unconditional. Demand determines whether enough paid shifts are available.
 if(q.noGig24)return;
 const crowd=q.gigLoad24||0;
 for(let i=0;i<2;i++){
  const d=37+i,stay=last===d;
  const ai=i?.26*q.tech23.office+.11*q.ai:.43*q.tech23.office+.20*q.ai;
  const base=c(.91+.055*i+.10*stay+.42*market-.15*stress-.42*crowd,.35,.995);
  const odds=c(base-ai*(i?.54:.69),.10,.99);
  if(u(4+i)<odds){
   const pay=([3.88,3.42][i]+2.25*(u(6+i)-.5)+.24*stay)*(1-.32*ai-.35*crowd);
   offer(d,Math.max(1.05,pay),.25*(k.freedom>.65),.025,'可以直接接单',u(8+i));
  }else if(stay&&u(4+i)<base)missed(d)
 }
}
function record(k,q,role){
 const previous=k.role;
 const type=previous>=32&&previous<=36?'craft':gig(previous)?'platform':[4,24,26,31].includes(previous)?'desk':'';
 if(type){
  k[type+'Time']=(k[type+'Time']||0)+1;
  if(q.missed23===previous&&role!==previous)k[type+'Blocked']=(k[type+'Blocked']||0)+1;
 }
 const working=q.y>=k.finish&&role!==22;
 if(!working)return;
 const flexible=gig(role);
 if(flexible){k.gigYears++;if(!k.firstGig24)k.firstGig24=q.y}
 if(!k.tried)k.startGap24=+unstable(role);
 if(unstable(role))k.gapYears24=(k.gapYears24||0)+1;
 if(role>=32&&role<=36)k.tradeYears24=(k.tradeYears24||0)+1;
 if(role>=2&&role!==8&&!flexible&&k.firstGig24&&q.y>k.firstGig24)k.gigExit24??=q.y;
}
module.exports={prepare,decide,employment,record,unstable,gig,names,titles,tradeJobs};

load["./path24.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// BX23. Parameters are scenario choices. Money is in 万, diffusion is an index, not unemployment.
const flex24=require('./path24.cjs');
const m=x=>Math.round(x*100)/100,c=(x,l=0,h=1)=>Math.max(l,Math.min(x,h));
const titles=['未升学','机电与自动化','商务与金融','师范与公共管理','法律','医学','音乐与美术','物流与服务','计算机与数据科学','人文与基础研究','体育'];
const extra=[0,0,.35,0,1.1,2.3,1.8,0,.45,.6,.35];
const dist=[0,.17,.13,.15,.09,.10,.045,.02,.17,.08,.045];
const training=[0,.08,.4,.12,.79,1,.95,0,.26,.88,.25];
const clipOdds=[0,.15,-.34,.04,-.3,.04,-.34,-.38,-.16,.025,.02];
function step(s,y,opt,draw){
 const pace=y<(opt.aiStart23||2039)?1:opt.pace23??1;
 const shock=draw(5300003+y),drift=draw(5310003+y);
 const delta=(.013+.011*drift+(shock<.18?.068:0))*pace*(1-.73*s.office);
 const office=Math.min(.96,s.office+delta);
 s.jump=office-s.office;s.office=office;s.pace=pace;
}
function init(k,a,r){
 const u=n=>r(k.j,2048*102+1050+n);
 const roll=u(0);let z=roll,desired=10;
 for(let d=1;d<=10;d++){z-=dist[d];if(z<=0){desired=d;break}}
 if(k.arts)desired=k.arts===14?10:6;
 else if(u(1)<.47)desired=[1,2,3,8,3,9,6][k.aim];
 k.wish=desired;k.fieldSkill=u(2);k.aiEntry=a.office;k.digital=c(.18+.20*k.ability+.2*k.drive+.20*u(3)+.12*k.cushion);
 k.notes23=k.years?[]:null;k.reskill=0;k.aiMiss=0;k.aiLoss=0;k.firstGap=0;k.entered=0;k.adult=0;k.redo=0;
 k.originalSchool=0;k.originalMajor=0;k.reason23='';k.dropout='';k.supervised=false;
}
function log(k,y,kind,line){if(k.notes23)k.notes23.push({y,kind,line})}
// Compare all feasible school-major pairs once. Recompute the same admission menu with
// only the AI signal removed to trace whether it actually affected the preference.
function program(k,d,slack,r,port){
 const u=n=>r(k.j,2048*102+1060+n);
 const voc=d===1,goal=k.aim,resources=c(slack/24),buffer=.61*resources+.39*k.cushion;
 const self=k.autonomy,affinity=(1-self)*k.bond*(!k.estranged);
 const options=voc?[1,7]:[1,2,3,4,5,6,8,9,10];
 let top=-9,id=1,plain=-9,noSignal=1,nomoney=-9,ideal=1;
 for(const f of options){
  const wish=f===k.wish,lag=training[f],tech=f===1||f===8;
  const fit=wish?.35+.28*self:.04*(tech&&goal===0||f===3&&goal===2);
  const family=(k.succession&&f===2?.35:0)+affinity*(f===2&&k.familyFirm?.28:f===3?.1:0);
  const noise=.68*(u(f)-.5),talent=wish?k.fieldSkill:u(12+f);
  const ease=f===1?.13:f===2?.105:f===3?.09:f===8?.10:f===10?-.14:f===6?-.10:f===9?-.035:0;
  const base=fit+family+ease+noise+.185*talent;
  const finance=lag*.55*(buffer-.55)+(f===2?.12*buffer:0)+(f===3||f===1?.12*(1-buffer):0)+(f===10?.10*(.5-buffer):0);
  const signal=k.aiEntry*clipOdds[f]+port*(f===1?.14:f===7?-.16:0);
  const score=base+finance+signal;
  if(base+signal>nomoney){nomoney=base+signal;ideal=f}
  if(!voc&&slack+.0001<extra[f])continue;
  if(score>top){top=score;id=f}
  if(base+finance>plain){plain=base+finance;noSignal=f}
 }
 return {id,surcharge:voc?0:extra[id],slack,signal:id!==noSignal,noSignal,financial:ideal!==id,ideal,
   bonus:.12*(k.wish===id)+.045*(top-.4)-.07*(voc?0:extra[id])/Math.max(1,slack)}
}
function assign(k,d,p,r,subjects){
 k.originalSchool=d;k.major=k.originalMajor=d?p.id:0;k.subject=titles[k.major];
 k.interest=['实用技术','经商创业','公共服务','收入与晋升','稳定就业','专业研究','文体'][k.aim];
 k.specialty=d>=2&&(k.major===4||k.major===5)?k.major-3:0;
 k.admission23=!!d&&p.signal;k.financial23=!!d&&p.financial;
 k.entrance=k.subject;k.wishName=titles[k.wish];
 if(d){
  const desired=k.wish;
  k.reason23=p.signal?'signal':(desired!==k.major&&d>1&&p.slack<extra[desired])?'cost':p.financial&&p.ideal===desired?'wait':k.major===desired?'interest':k.succession&&k.major===2?'family':'choice';
  k.withoutAI=titles[p.noSignal];
 }
}
function exam(k,q,u){
 const voc=k.school===1;
 const base=c((voc?.078:.12)+.095*(.5-k.ability)+.04*(.5-k.drive)+.035*(k.school===3)+.035*(k.major===5),.03,.30);
 const tech=.065*(k.major===1||k.major===8)*(k.digital-.38);
 const first=c(base-tech,.02,.35);
 const other=u(2);
 if(other<.009+.016*(k.school===3)||k.arts&&other<.18||k.enterprise>.94&&other<.065){
  k.dropout=k.arts?'arts':k.enterprise>.94?'venture':'other'
 }else if(u(0)<first){
  if(u(1)<(voc?.63:.45)+.13*k.drive){
   k.makeup=q.y;log(k,q.y,'exam','有一门课没过，补考后拿到了文凭。')
  }else{
   const cost=m((voc?.34:k.school===3?2.45:.90)+.30*(k.major===5)),f=q.parents[k.j];
   const parent=k.j===0?q.sCash:f.cash;
   const usable=q.noGifts||!k.helpScale||f&&(f.board||f.claim||f.unmet)?0:Math.max(0,parent-6-(f?.cost||0)-(k.j===2?q.pledge||0:0));
   const part=m(Math.min(cost,usable*(k.helpScale||0)*.62)),own=m(cost-part);
   if(k.cash+.001<own)k.dropout='funds';
   else {
    k.cash=m(k.cash-own);k.spent=m(k.spent+own);
    if(k.j===0){q.sCash=m(parent-part);q.shen=m(q.sCash+q.fixed)}else f.cash=m(parent-part);
    k.extraPaid=part;k.extraOwn=own;k.redo=q.y;k.finish++;k.degree=0;
    log(k,q.y,'redo',(part?'家里帮忙付了延读的费用。':'用自己的钱付了延读的费用。')+'晚一年再考。');
    return
   }
  }
 }
 if(k.dropout){k.degree=0;k.postgrad=false}else k.degree=k.school
}
function year(k,q,r){
 const {y,tech23:a}=q,j=k.j;
 // Distinct from family, job and marriage draws. No future-year information.
 const u=b=>r(j,2048*102+1130+(y-2052)*14+b);
 const study=y<k.finish;
 const learn=study||k.postgrad&&y<k.finish+3;
 const opportunity=learn?.34+.24*k.drive+.10*(k.major===1||k.major===8):
  .045+.06*k.drive+.1*!!q.openTraining+.14*(flex24.unstable(k.role))+.09*(a.office-k.aiEntry>.14);
 if(y>2052&&u(5)<opportunity&&k.digital<.94){
  const fee=learn?0:q.openTraining?.13:.43;
  if(k.cash>=fee+(learn?0:1.55)){
   k.cash=m(k.cash-fee);k.spent=m(k.spent+fee);
   k.digital=c(k.digital+.105+.08*k.drive);k.reskill++;
   if(learn&&!k.atSchool&&a.office>=k.aiEntry+.04){
    k.atSchool=y;log(k,y,'class','学校开了 AI 实训课，学着检查机器给出的结果。')
   }else if(!learn&&!k.retrain&&(k.impact23||k.aiLoss||flex24.unstable(k.role))){
    k.retrain=y;log(k,y,'training',q.openTraining?'参加了有补贴的 AI 在职培训。':'自费上了 AI 应用课。')
   }
  }
 }
 if(k.school&&y===k.finish){
  if(k.redo){
    if(u(4)<.81+.12*k.ability){k.degree=k.school;k.dropout=''}
    else if(k.school>=2&&u(9)<.40){
      k.major=1;k.subject=titles[1];k.degree=1;k.transfer=y;k.specialty=0;k.postgrad=false;
      log(k,y,'trade','转到职校读完了机电课程，拿到了职业文凭。')
    }else{k.dropout='exam';k.degree=0;k.postgrad=false}
  }else exam(k,q,u);
  if(k.dropout){
   const why={exam:'重修后仍没通过考核。',funds:'付不起再读一年的费用，只好先离校工作。',venture:'想早点试试做生意，没等到毕业就离校了。',arts:'为了训练或演出，提前离开了学校。',other:'因个人原因中断学业。'};
   log(k,y,'exit',why[k.dropout]);
  }
 }
 if(y>=k.finish&&!k.firstDecision){
  k.firstDecision=y;k.firstDegree=k.degree;
  k.eduReason=k.degree?0:k.school?3+k.school:k.eduReason;
  k.exitCode=k.eduReason;
 }
 const cost=q.openTraining?.42:.85;
 if(!k.degree&&y>=k.finish+2&&!k.adult&&k.cash>cost+1.6&&u(6)<.017+.035*!!q.openTraining+.045*(flex24.unstable(k.role))+.052*(k.aim===0)+.03*(k.aiMiss>0)){
  k.adult=y;k.cash=m(k.cash-cost);k.spent=m(k.spent+cost);k.degree=1;k.eduReason=0;
  k.major=k.learn24&&k.wish>=11&&k.wish<=15?k.wish:k.aim===0||u(8)<.68?1:7;k.subject=flex24.titles[k.major];k.specialty=0;
  log(k,y,'adult','一边工作一边读夜校，拿到了'+k.subject+'的职业文凭。')
 }
}
function record(k,q,work,role){
 const entry=role>1&&role!==8&&role!==22&&!flex24.gig(role);
 if(q.y>=k.finish&&role!==22&&!k.tried){
  k.tried=q.y;k.firstGap=+(role<2);k.firstRole=role
 }
 if(entry&&!k.entered)k.entered=q.y;
 if(q.y>=k.finish&&role<2)k.weakYears=(k.weakYears||0)+1;
 const p=k.path?.at(-1);
 if(p&&p.year===q.y){p.degree=k.degree;p.major=k.major}
 const blocked=q.missed23;
 if(blocked!==undefined){
  k.aiMiss++;if(k.role===blocked&&role!==blocked)k.aiLoss++;
  k.firstMiss??=q.y;if(flex24.unstable(role))k.impact23??=q.y;
  // Suppress unrelated missed opportunities. The annual counter above uses every observation.
  const relevant=flex24.unstable(role)||blocked===k.role||blocked===18||blocked===20||
   (blocked===24&&k.major===2||blocked===31&&k.major===8)&&role!==6;
  if(k.notes23&&relevant)k.notes23.push({kind:'ai',y:q.y,blocked,last:k.role,role})
 }
}
module.exports={step,init,program,assign,year,record,titles};

load["./path23.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
const occupations24=require('./path24.cjs');
const kin22=require('./family22.cjs');
// V17 | amounts in 万元. Weights below specify a game scenario, not estimated population parameters.
const clip=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)), m=x=>Math.round(x*100)/100;
const interests=['实用技术','经商创业','公共服务','收入与晋升','稳定就业','专业研究','文体'];
const subjects=['未入学','机电与自动化','商务与金融','人文与教育','法律','医学','艺术与体育','物流与服务'];
const jobs=['找工作','打零工','港口物流','机电检修','专业服务','公共部门','企业管理','自己做生意','靠资本收入生活','市政府科员','中学教师','社区民警','驻唱歌手','自由画师','职业球员','知名歌手','知名画家','职业球星','律所实习','执业律师','住院医师培训','住院医师','医学研究生','自动化工程师','金融分析','机电学徒','行政与客户服务','港企董事','社区社工','港口安全检查员','市图书馆馆员','软件与数据工程师'];
jobs.push(...occupations24.tradeJobs,...NorthJobs.roles.map(v=>v[0]));
// Streams 1600+ remain stable across applications. Neither player identity nor ending is used.
function profile(k,r,control){
 const u=i=>r(k.j,1600+i),wealth=Math.max(0,k.asset);
 k.cushion=wealth/(wealth+110);
 k.familyFirm=!!control;
 const a=u(0);
 k.aim=k.arts?6:a<.20?0:a<.34?1:a<.47?2:a<.66?3:a<.86?4:5;
 k.conviction=.62+.65*u(1);
 k.succession=control&&(u(2)<.36+.24*(k.aim===1||k.aim===3)-.19*(k.aim===2));
 k.publicPick=u(3)<.38?9:u(3)<.73?10:11;
 k.tenure=0;k.trained=false;
 k.independent=u(5)<.12+.32*(1-k.drive);
 k.path=k.years?[]:null;
}
function education(k,d){
 const scholarly=k.aim===5||k.aim===2;
 if(d===1)return .09*(k.aim===0)+.025*(k.aim===4)-.065*scholarly;
 return .075*k.cushion+.047*(k.ability-.5)+.043*k.succession+.048*scholarly+
    (d===3?.04*k.cushion:0)-.048*(k.aim===0);
}
function subject(k,r){
 const v=r(k.j,1604),a=k.aim;
 if(k.arts)k.major=6;
 else if(!k.school)k.major=0;
 else if(k.specialty)k.major=k.specialty+3;
 else if(k.school===1)k.major=v<(.52+.3*(a===0)-.19*(a===1))?1:7;
 else{
  const eng=.32+.37*(a===0)+.10*(a===5)-.14*(a===2)-.13*k.succession;
  const biz=.29+.26*(a===1||a===3)+.29*k.succession-.13*(a===2);
  k.major=v<eng?1:v<eng+biz?2:3;
 }
 if(k.degree<2)k.publicPick=11;
 k.interest=interests[a];k.subject=subjects[k.major];
}
// A common offer set. Incumbency increases retention, but jobs can disappear.
// Only an accepted offer can trigger tuition-independent spending or a new venture.
function choose(k,q,u,contacts,control,available,essential,cap,market,stress,coop){
 const {t,ai,x}=q,last=k.role,pro=k.degree>=2,qualified=k.degree>0,over=k.degree===3;
 const eng=qualified&&k.major===1,biz=pro&&k.major===2,hum=pro&&k.major===3;
 const a=k.aim,cv=k.conviction,entry=k.stable,rich=k.cushion,loyalty=k.succession&&control;
 const portable=contacts+.12*(k.ability-.5)-.12*stress-.04*t;
 q.engineer23=0;
 const options=k.path?[]:null;
 const blocked=q.v22&&k.path?[]:null;
 let best=-Infinity,role=0,pay=0,reason='',kept=false,investment=0;
 function offer(d,w,fit,security,detail,noise,stake=0){
  const stay=d===last,switching=last>=2&&!stay&&last!==25&&!occupations24.gig(last);
  if(stay)kept=true;
  const penalty=switching?.74+.16*Math.min(4,k.tenure)+.45*((q.v22?kin22.civil(last):last>=9&&last<=11)):0;
  const buffer=clip(available/(essential*3));
  const utility=w*(1+.12*(a===3)-.11*buffer)+fit*cv+
    security*(.38+1.25*(a===4)+.48*(1-k.risk))+
    (stay?(occupations24.gig(d)?.10:.52):0)-penalty+1.65*(noise-.5);
  if(options)options.push({role:d,job:jobs[d],pay:m(w),score:m(utility)});
  if(utility>best){best=utility;role=d;pay=m(w);reason=detail;investment=stake}
 }
 const a23=q.tech23,office=a23?.office??ai,know=k.digital||0,skill=1-.60*know;
 function missed(d){
  if(blocked)blocked.push(d);
  if(a23&&(q.missed23===undefined||d===last))q.missed23=d;
 }
 const publicLast=last>=9&&last<=11;
 if(q.v22)kin22.publicOffers(k,q,u,offer,stress,loyalty);
 else if(qualified){
  const d=publicLast?last:k.publicPick;
  // A new applicant must want the position, pass selection, and prefer it to actual alternatives.
  const trained=d!==11||u(45)<.64+.30*k.ability;
  const apply=clip(.23+.65*(a===2)+.32*(a===4)+.15*(last<2)-.12*(last===6)-.12*loyalty);
  const chance=clip((pro?.125:.082)*(.60+.80*k.ability)*(1-.56*stress)*(x.fund<0?.65:1)
      *(1+.38*(d===10&&hum)+.50*(a===2)),.006,.32);
  if(publicLast?u(38)<.968-.07*stress:trained&&u(44)<apply&&u(38)<chance){
   const w=[6.45,6.20,6.55][d-9]+.65*(u(40)-.5)+.12*Math.min(4,publicLast?k.tenure:0);
   offer(d,w,4.85*(a===2)+1.2*(a===4)+.75*(hum&&d===10),1,a===2?'愿意从事公共服务':'通过招录，工作较稳定',u(47));
  }
 }
 // One full paid apprenticeship year qualifies a non-engineer only from next year.
 if(!eng&&!k.trained&&u(56)<clip(.06+.13*!!q.openTraining+.14*(a===0)+.07*k.ability+.45*market,.02,.56))
  offer(25,4.05+.75*u(57),1.8*(a===0),.44,'先跟师傅学一年检修',u(58));
 const admin=.21+.26*hum+.14*biz+.10*(k.major===7)+portable+market+.34*(last===26);
 const adminOdds=clip(admin-(a23?.58*office*skill:.22*ai),.03,.96);
 if(a23&&(qualified||entry>0)&&u(59)>=adminOdds&&u(59)<clip(admin,.03,.96))missed(26);
 if((qualified||entry>0)&&u(59)<adminOdds)
  offer(26,(5.55+.78*u(60)+.40*over+.17*Math.min(entry,4))*(a23?1-.27*office*skill:1),.84*hum+.31*(a===2),.55,'拿到了行政或客户服务岗位的录用通知',u(61));
 if(a23&&pro&&k.major===8){
  const keep=last===31,b=.47+portable+market+.07*over+.32*keep;
  const chance=clip(b+office*(.28*know-.44*(keep?.67:1))-.45*a23.jump,.02,.97);
  if(u(16)<=chance)offer(31,9.28+.58*over+.2*Math.min(4,entry)+.6*u(17)+1.2*office*(know-.48),1.25*(a===0||a===5),.40,'通过软件和数据岗位的技术面试',u(14));
  else if(u(16)<=clip(b,.02,.97))missed(31)
 }
 for(const d of [2,3,4,6,23,24]){
  const keep=last===d;
  if(!keep&&((d===3&&!eng&&!k.trained)||(d===4&&!pro)||(d===6&&!(control&&(loyalty||pro||entry>=1))&&!(pro&&(biz||entry>=2))&&entry<3)||
     (d===23&&!(eng&&pro))||(d===24&&!biz)))continue;
  const family=d===6&&control;
  let base,risk,wage,fit,plus,why;
  switch(d){
   case 2:base=.61;risk=.58;wage=4.65;plus=.10*(k.major===7&&qualified);fit=.48*(k.major===7);why='港口有招工名额';break;
   case 3:base=.49;risk=.15;wage=6.35;plus=.17*eng;fit=1.1*(a===0)+.48*eng;why=eng?'学过机电技术':'完成了检修学徒培训';break;
   case 4:base=.46;risk=.28;wage=8.85;plus=.07*hum;fit=.82*(a===5)+.4*hum;why='大学学历符合要求';break;
   case 6:
    // Management vacancies: succession, internal promotion, or market hire.
    // Generic labour demand and family contacts cannot independently add full-sized offers.
    base=.015;risk=.07;wage=10.15;
    plus=(family?(loyalty?.51:.23):0)+.065*biz+.025*Math.min(4,k.tenure)+
       .045*(pro&&entry>=2)+.035*(qualified&&entry>=3)-.14*(x.bank<0);
    fit=1.52*loyalty+.65*(a===1||a===3);why=family?'家里控股，获得管理岗位的机会':entry>=3?'连续工作多年，获得晋升机会':'符合管理岗位的招聘要求';break;
   case 23:base=.49;risk=.08;wage=9.10;plus=.15*ai+.08*over;fit=1.9*(a===0)+.67*(a===5);why='工科毕业，港口需要自动化人才';break;
   case 24:base=.23;risk=.37;wage=9.65;plus=.09*over+.12*rich+.45*contacts;fit=1.15*(a===3)+.48*(a===1);why='商科毕业，获得金融岗位的机会';break;
  }
  let odds=d===6?(keep?clip(.965+.24*market-.10*stress-.12*(x.bank<0),.55,.99):
   clip(base+.30*portable+plus+.23*market-ai*risk+.02*over,.008,.91)):
   clip(base+portable+plus+market-ai*risk+(keep?.34:0)+.06*over,.025,.98);
  let before23;
  if(a23){
   const f=d===2||d===3||d===23?ai:office;
   const impact=d===23?-.16-.16*know:d===3?.16-.13*know:d===2?.62*skill:d===4?.49*skill:d===24?.51*skill:family?.035:.14*skill;
   const clamp=v=>clip(v,d===6?.008:.025,d===6?(keep?.99:.91):.98);
   const zero=d===6?(keep?.965+.24*market-.10*stress-.12*(x.bank<0):base+.30*portable+plus+.23*market+.02*over):
     base+portable+plus-(d===23?.15*ai:0)+market+(keep?.34:0)+.06*over;
   before23=clamp(zero);
   odds=clamp(zero-f*impact*(keep&&impact>0?.77:1)-(d===24||d===4?.7*a23.jump:0))
  }
  const slot=d===23?50:d===24?53:d;
  if(u(slot)>odds){
   if(a23){if(u(slot)<=before23)missed(d)}else if(blocked){
    const baseOdds=d===6?(keep?odds:clip(base+.30*portable+plus+.23*market+.02*over,.008,.91)):
      clip(base+portable+plus+market+(keep?.34:0)+.06*over,.025,.98);
    if(u(slot)<=baseOdds)blocked.push(d);
   }
   continue
  }
  if(a23&&options&&d===23&&!keep&&u(slot)>before23)q.engineer23=q.y;
  let w=wage+.85*(u(d>=23?slot+1:d+20)-.5)+.57*over+.21*Math.min(entry,4);
  if(a23)w*=1+(d===2||d===3||d===23?ai:office)*(.15*know+(d===23?.075:d===3?-.04:d===6?-.07:d===2?-.21:-.19));
  offer(d,w,fit,d===3?.5:d===2?.18:.36,why,u(d>=23?slot+2:d===6?49:d+7));
 }
 const fundable=available+(q.v22&&!k.started?q.shopOffer?.amount||0:0);
 if(!k.started&&fundable>=5.2){
  const p=.018+.115*k.risk**2+.029*qualified+.02*(k.lastTrouble||0)+.028*coop+.02*market+.18*(a===1)+.04*biz+.035*rich+(q.v22?.105*(k.enterprise-.5):0);
  if(u(13)<p*(1-.58*t)){
   const invest=m(Math.min(16,3+.16*(fundable-5)));
   // Only the expected draw enters the choice. This year's success/failure is unknown.
   // Include a discounted prospect of growth. No future profit or valuation is booked as income.
   const upside=clip(.10+.11*k.ability+.055*qualified+.07*contacts+market*.38,.025,.42);
   const potential=upside*Math.min(invest,10)*(.65+.65*k.risk);
   offer(7,2.75+.32*invest,4.35*(a===1)+2.45*k.risk+.7*rich+.72*biz+potential+(q.v22?1.8*(k.enterprise-.5):0),-.5,
    a===1?'想经营自己的生意':'有本钱，也愿意承担经营风险',u(48),invest);
  }
 }
 if(cap>=essential*1.1&&u(18)<.34+.31*(last===8))
  offer(8,0,3.1+2*(a===4)+1.4*(1-k.drive)+4.2*(q.v22?k.autonomy:k.independent)+Math.min(4,cap/essential),.28,'资本收入足够支付生活费',u(46));
 if(q.v24)occupations24.employment(k,q,market,stress,offer,missed);NorthJobs.hire(k,q,offer);
 if(!role&&u(19)<.68){role=1;pay=m(1.3+1.88*u(20));reason='暂时没拿到长期合同'}
 if(!role)reason='还没找到合适的工作';
 if(options){
  if(last===role&&role>=2)reason='留在原岗位';
  else if(last>=2&&!occupations24.gig(last)&&!kept&&last!==7&&last!==25)reason='原岗位没能保住，'+reason;
  k.path.push({year:q.y,last,role,reason,options,...(blocked?{blocked,trained:k.trained,experience:entry,control,...(a23&&role===23&&q.engineer23===q.y?{newDemand:true}:{})}: {})});
 }
 return {role,pay,investment};
}
module.exports={profile,education,subject,choose,jobs,subjects,interests};

load["./career17.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
const kin22=require('./family22.cjs');
// In-game real 万. External partners are outside the 101 dynasties. Their savings
// never enter either ranking. A couple in the panel splits one deed and one loan.
const m=x=>Math.round(x*100)/100,cl=(x,a,b)=>Math.max(a,Math.min(x,b));
function life(k){
 k.house='在校住宿';k.half=0;k.loan18=0;k.due18=0;k.purchase=0;k.lastSale=0;k.spouse=-1;k.wedding=0;k.born=0;k.met=-1;k.meeting=0;k.support=0;k.homeNet=0;k.bills=0;k.costKids=0;
 k.events=k.years?[]:null;
}
function log(k,y,what){if(k.events)k.events.push([y,what])}
function addr(k,y,state){
 if(state!==k.house){log(k,y,state);k.house=state}
}
function mature(k,y){return y>=k.finish&&!(k.postgrad&&k.degree&&y<k.finish+3)}
function homeCost(k,q,rent){
 if(!mature(k,q.y))return 0;
 const share=k.wedding?.56:1;
 return k.half?k.due18:k.house==='跟父母同住'?m(.25*rent):m(share*rent);
}
function childcare(k){return k.born?m((k.wedding?.68:1.12)+.035*Math.max(0,Math.min(15,k.wage))):0}
function families(kids,q,r){
 const {x,y,t}=q;
 const age=y-2034;
 const R=(k,b)=>r(k.j,1100+24*(y-2052)+b);
 // A common encounter must happen on both calendars. Study and trade raise its chance.
 for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
  const a=kids[i],b=kids[j];
  if(a.meeting||b.meeting)continue;
  const school=a.school&&a.school===b.school&&y<Math.min(a.finish,b.finish);
  const same=a.role>=2&&a.role===b.role;
  const link=school?'同学的读书会':same?'同行的培训课':'渡口的旧书摊';
  if(R(a,10+j)<.004+.014*!!school+.01*same){
   a.met=j;b.met=i;a.meeting=b.meeting=y;a.whereMet=b.whereMet=link;
   log(a,y,'在'+link+'认识'+['沈明远','林小满','周予安'][j]);log(b,y,'在'+link+'认识'+['沈明远','林小满','周予安'][i]);
  }
 }
 for(const k of kids){
  if(!mature(k,y))continue;
  const mate=k.met>=0?kids[k.met]:null,ready=age>=23&&!k.wedding,solid=k.wage+k.passive>=k.essential||k.cash>=6;
  if(ready&&mate&&k.j<mate.j&&!mate.wedding&&mature(mate,y)&&y>k.meeting&&!k.half&&!mate.half&&R(k,5)<(solid?.083:.034)){
    k.spouse=mate.j;mate.spouse=k.j;k.wedding=mate.wedding=y;
    log(k,y,'和'+['沈明远','林小满','周予安'][mate.j]+'结婚');log(mate,y,'和'+['沈明远','林小满','周予安'][k.j]+'结婚');
  }
  if(ready&&!k.wedding&&R(k,2)<cl(.043+.016*(age-23)+.053*solid+.017*!!k.half-.025*(k.role===0),.02,.26)){
   k.wedding=y;log(k,y,'结婚');
  }
  if(k.wedding===y){
   const fee=m(Math.min(1.25,Math.max(0,k.cash-2)*.1));k.cash=m(k.cash-fee);k.spent=m(k.spent+fee)
  }
  if(k.wedding&&y>k.wedding&&!k.born&&(k.spouse<0||k.j<k.spouse)&&R(k,3)<.115+.09*solid+.072*!!k.half+.022*Math.min(4,y-k.wedding)){
   k.born=y;log(k,y,'第一个孩子出生');if(k.spouse>=0){const v=kids[k.spouse];v.born=y;log(v,y,'第一个孩子出生')}
  }
 }
 for(const k of kids){
  if(!mature(k,y)||k.spouse>=0&&k.spouse<k.j)continue;
  const partner=k.spouse>=0?kids[k.spouse]:null,pair=partner?[k,partner]:[k];
  if(k.half){
    if(pair.some(a=>a.missed)){
      for(const a of pair){
       // Non-recourse liquidation. A buyer pays the remaining loan first.
       const proceeds=m(.91*x.home*a.half-a.loan18);
       a.cash=m(a.cash+Math.max(0,proceeds));a.deficiency=Math.max(0,-proceeds);a.loan18=a.due18=a.half=0;a.lastSale=y;
       if(q.v22)a.homeWhy='sold';addr(a,y,'卖房后改租')
      }
    }
  }else{
    const half=partner?.5:1,price=x.home*half,down=m(price*(.25+.12*t)),principal=m(price-down);
    const rate=.032+.034*t,annual=m(principal*rate/(1-(1+rate)**-30));
    const can=a=>!a.lastSale||y-a.lastSale>=3;
    if(q.v22&&age>=22&&kin22.buy(pair,q,half,R(k,6),addr)){
     // The purchase and matched debits are posted together by buy().
    }else if(!q.v22&&age>=22&&pair.every(a=>can(a)&&a.cash>=down+3.5&&a.stable>=2&&annual<=.35*(a.wage+a.passive))&&R(k,6)<.27+.11*!!k.born+.09*k.prefer){
     for(const a of pair){
      a.half=half;a.cash=m(a.cash-down);a.loan18=principal;a.purchase=y;a.rate18=rate;a.due18=annual;
      addr(a,y,partner?'两人共同买房':a.lastSale?'重新买房':'贷款买房');
     }
    }else{
     const share=!(q.v22&&k.estranged)&&!k.wedding&&(k.cash<1.6||k.role===0||k.wage<3&&R(k,7)<.52);
     for(const a of pair)addr(a,y,share?'跟父母同住':k.wedding?'夫妻租房':'自己租房');
    }
  }
  for(const a of pair){
   a.homeNet=m(a.half*x.home-a.loan18);
   if(a.cash<0||a.loan18<0||!Number.isFinite(a.homeNet+a.cash))throw Error('young household balance');
   if(a.years)Object.assign(a.years.at(-1),{address:a.house,debt:a.loan18,cash:a.cash,homeNet:a.homeNet,married:!!a.wedding,kids:+!!a.born});
  }
 }
}
function service(k,q,paid,need){
 k.missed=false;
 if(k.half){
  const debt=k.loan18*(1+k.rate18),pmt=Math.min(k.due18,Math.max(0,paid-1.75));
  k.missed=pmt<k.due18-.005;
  k.loan18=m(Math.max(0,debt-pmt));
 }
 if(k.born)k.costKids=m(k.costKids+Math.min(childcare(k),Math.max(0,paid-(need-childcare(k)))));
}
// Memo accounts allow applying exactly the same operating test to V17 and V18.
// Profit is a proxy for operating cash after routine costs, excluding new equity.
function business(B,q){
 const {y,o,L,x,t,ai,rival,vs,launch,venture,merged,linClosed,swapPrice,shopProfit,contractor}=q;
 if(!o.coop)return 0;
 const a=B.biz18;
 let change=0;
 if(!launch){
  if(B.shop){a.shop5.push(shopProfit);if(a.shop5.length>5)a.shop5.shift()}
  if(B.shopClosed===y&&B.risk18){
   a.clear=m(.75+2*B.r(y,91)+1.4*t);change-=a.clear;
  }
 }else if(!merged||merged===y){
   if(y===launch){
     a.outlay=B.risk18?m(3.2+Math.min(2.8,Math.max(0,L.cash-5)*.24)):2;
     a.guarantee=B.risk18?m((3+4*B.r(y,92)+2*t)*(contractor?.74:1)):0;
     change-=a.outlay-2;
   }
   if(venture>0){
    const sales=(.55+.90*B.r(y,93))*(.48+.38*Math.min(1.6,x.cargo/135)+.24*contractor+.10*ai);
    const flow=m(Math.sqrt(venture)*(.69*sales-.18*(vs.pressure||0))-.97-.62*t-.19*rival);
    a.profit5.push(flow);if(a.profit5.length>5)a.profit5.shift();
    a.tot=m(a.tot+flow);
    if(B.risk18){
      // Working-capital calls capped at 3.5; company shareholders keep limited liability.
      const call=m(Math.min(Math.max(0,-flow)*vs.share*1.6,Math.max(0,3.5-a.calls)));
      const pay=m(Math.max(0,flow)*.28*vs.share);
      a.calls=m(a.calls+call);a.payout=m(a.payout+pay);change+=pay-call;
    }
   }
   if(B.risk18&&y-launch<3&&(venture>0||linClosed===y)){const wages=m((1.05-.24*contractor)*(1-.18*(y-launch)));a.time=m(a.time+wages);change-=wages}
   if(linClosed===y&&B.risk18){
    a.called=m(a.guarantee*Math.max(.2,1-(y-launch)/8)*(.65+.35*B.r(y,94)));
    change-=a.called;
   }
   if(merged===y)a.exit=m(swapPrice*vs.share);
 }
 return m(change)
}
function metrics(B,r,kid,coop){
 const e=r.end12,a=B.biz18;
 const test=arr=>arr.length>=3&&arr.filter(v=>v>0).length>=3&&arr.reduce((s,v)=>s+v,0)>0;
 const kept=!!(B.shop&&!e.launch&&B.shopNet>=4&&test(a.shop5));
 const company=!!(e.merged?a.exit>a.outlay+a.calls:e.ventureState==='operating'&&test(a.profit5)&&a.tot>0&&e.linStock+a.payout>a.outlay+a.calls);
 const success=!!coop&&(kept||company);
 return {from18:kid.from,firmEnd:e.ventureState,merged18:+!!e.merged,spent18:a.outlay,pay18:a.payout,success:+success,shopWin:+kept,companyWin:+company,top:+(kid.familyRank>81),up18:+(kid.familyRank>81&&kid.from<=20),kidTop:+(kid.to>81),marry:+!!kid.wedding,parent:+!!kid.born,house18:+!!kid.half,meet:+r.youth.children.slice(0,3).some(k=>k.meeting),cross18:+(kid.spouse>=0),loss18:m(a.called+a.calls+a.clear),exit18:a.exit}
}
module.exports={life,homeCost,childcare,service,families,metrics,business,mature};

load["./generation18.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// All amounts are in 万. Sales and expenses are annual, debt and equipment are closing balances.
const m=x=>Math.round(x*100)/100, c=(x,l,h)=>Math.max(l,Math.min(x,h));
function init(B,o,opt){
 const base=o.track[9]==='local'&&!o.promises.includes('patent');
 return {active:true,share:.40,rounds:0,raised:0,cash:2.8,gear:5,debt:4,term:base?2045:0,base:+base,
   fleet:0,flagship:0,awards:0,termYears:0,renew:0,n:1,launch:0,closed:0,merged:0,sold:0,value:3.8,peak:0,cap:0,comp:0,
   renewLost:0,fleetLost:0,firstBranch:0,fullClose:0,access:B.r(2038,105),quality:B.r(2038,106),talent:B.r(2038,107),risk:B.r(2038,108),
   scope:1,momentum:0,age:0,five:0,ten:0,profit:[],returns:0,exit:0,spent:0,
   shock:0,bill:0,called:0,ageExit:0,soldHome:0,restart:0,lastFull:0,
   totalProfit:0,low:0,writeoff:0,written:0,full:false,topups:0,hadBad:0,atClose:0,debtEnd:0,lossWage:0,
   rev:0,fullYears:0,pt:0,trace:opt.firmTrace?[]:null
 };
}
function year(b,{B,y,o,L,x,ai,rival,t,lead,patent,roll}){
 const R=j=>B.r(y,110,j);
 b.full=false;b.pt=0;b.bill=b.writeoff=b.tax=b.dividend=b.wage=0;
 b.search=R(18);
 if(!b.active)return;
 const prev=b.cash,priorDebt=b.debt;
 let capital=0,credit=0,capex=0,drawn=0;
 // A joint pilot is not a guaranteed order. A ten-year contract signed in 2036 expires after 2045.
 const withdrawn=b.term>=y&&!!x.failed;if(x.failed)b.term=0;
 const local=c(.45*x.cargo/145+.55*x.spend/100,.52,1.30);
 if(!B.shopOnly&&!b.launch&&y<=2049&&L.cash>=6.5&&!L.claim&&x.skill&&L.secure&&
    roll(10)<(patent?.68:b.term>=y?.46:.19)*(1-.5*t)*c(.39+.36*x.cargo/145-.17*rival,.35,.92)){
   b.launch=y;b.age=0;b.five=b.ten=0;b.profit=[];b.totalProfit=0;
   // Partners invest pro rata. An existing business converts once, never pays two salaries.
   const own=m(Math.min(L.cash-2.6,3.4+1.6*b.risk));
   L.cash=m(L.cash-own);drawn+=own;b.spent=m(b.spent+own);
   capital+=m(own/b.share);credit+=m(14-4*t);capex+=15;
   b.scope=1;b.momentum=0;
 }
 const tech=!!b.launch;
 b.age++;
 const incumbent=b.term===y-1;const large=b.flagship;
 if(!tech&&b.term<y&&!x.failed&&(incumbent||(y-2039)%3===0)&&
    (incumbent||b.age>1||x.skill)&&!L.claim){
   const chance=c(.010+.37*incumbent+.055*x.skill+.06*x.renew+.025*patent+.14*(b.n>1)+.08*b.quality+
     .06*(b.totalProfit>4)-.12*t-.14*(x.bank<150),.012,.85);
   if(R(2)<chance){b.awards++;b.renew+=+incumbent;b.term=y+3+Math.floor(R(3)*2);
     b.flagship=+(x.skill&&b.totalProfit>=7&&b.n>=2&&R(20)<.13+.44*b.quality+.19*incumbent);}
 }
 const contract=!tech&&b.term>=y;
 const losing=!tech&&(withdrawn||incumbent)&&!contract;
 if(losing){b.renewLost++;if(large)b.fleetLost++;}
 b.termYears+=+contract;const fleet=contract&&b.flagship;b.fleet+=+fleet;
 b.comp=c(.22+.39*rival+.28*R(4)+.13*lead,.12,1);
 const q=(tech?.48*b.quality+.52*b.talent:.72*b.quality+.28*b.access);
 // A branch needs customers, two profitable years, deposits and equipment. Its rent persists if orders fall.
 const earned=b.profit.slice(-2).filter(a=>a>0).length===2;
 if(!tech&&b.n<5&&earned&&b.cash>6&&local>.72&&
    R(5)<c(.012+.09*b.risk+.045*(b.n===1)+.08*b.access-.18*t-.055*(b.n-1),.015,.48)){
   b.firstBranch||=y;b.n++;capex+=10;credit+=m(6*(1-.65*t));
 }
 b.full=tech||contract||b.n>1;
 if(b.full){b.lastFull=y;b.fullYears++}else b.pt=1;
 const scale=tech?b.scope:b.n;
 const wear=m(b.gear*(tech?.17:.14));
 const payback=m(Math.min(b.debt,.17*b.debt+.2*scale));
 const interest=m(b.debt*(.055+.065*t));
 // Heterogeneous demand, correlated bid risk and a finite addressable market.
 b.momentum=c(.60*b.momentum+(R(6)-.5)*(tech?.49:.34),-.48,.45);
 const cycle=c(1+b.momentum,.5,1.42);
 const change=tech?(.86+.10*patent+.45*(q-.5)+.23*(local-1)+.21*ai-.30*(b.comp-.5)):
     (1+.48*(q-.5)+.28*(local-1)+.06*x.skill-.13*ai-.16*(b.comp-.5));
 b.cap=m(tech?(68+820*b.access**3)*c(1.02+.53*ai-.53*b.comp,.55,1.5):
      (26+137*b.access+.15*x.cargo)*local);
 const order=contract?m((fleet?115:24)*c(.5+.5*x.cargo/145,.64,1.16)):0;
 const gross=m(Math.min(b.cap,(tech?57.5:(b.age<=3?15.9:b.age<=8?18.0:20.8)+Math.min(3,b.n-1)*3.2)*scale*cycle*change)+order);
 const event=R(7)<(tech?.105+.065*b.comp:.104+.062*b.comp);
 b.shock+=+event;
 const lost=m(event?gross*(.26+.38*R(8)):0);
 b.rev=m(gross-lost);
 // The first renewal of workshop certification requires retraining and a diagnostic equipment lease.
 const upgrade=tech?(b.age>4&&R(19)<.070+.055*b.comp?m(scale*(9+14*R(21))):0):
   (b.age>=5&&b.age<=9&&R(19)<.35?m((2.3+3.9*R(21))*(x.skill?.88:1.10)):0);
 const supplies=m(gross*(tech?.34+.018*(scale-1)/scale:.41));
 const overhead=m(tech?5.3+17.85*scale+upgrade:8.25*scale+upgrade+(losing?(large?6.5:1.9):0)+(contract?(fleet?36:4.6):0)+(b.n>1?1.8:0));
 const wageTarget=b.full?8.6:0;
 const available=prev+capital+credit-capex+b.rev-supplies-overhead-interest;
 b.wage=m(c(available-payback,0,wageTarget));
 const before=m(b.rev-supplies-overhead-interest-wear-b.wage);
 b.tax=m(Math.max(0,before)*.16);
 const profit=m(before-b.tax);
 b.profit.push(profit);if(b.profit.length>5)b.profit.shift();
 b.totalProfit=m(b.totalProfit+profit);
 const avg=b.profit.reduce((s,n)=>s+n,0)/b.profit.length;
 let room=available-b.wage-payback-b.tax;
 // Reinvestment is optional. Banks tighten credit under stress. Equity is priced before the new money arrives.
 if(tech&&profit>0&&gross>.72*scale*55&&b.cap>Math.max(gross*1.1,scale*55)&&R(9)<.20+.26*q+.17*b.access){
   const inc=Math.min(scale*(.16+.42*R(10)),b.cap/55-scale);
   const spend=m(inc*32),bank=m(Math.min(spend*.32,Math.max(0,b.rev*.40-b.debt))*(1-t));
   const need=m(Math.max(0,spend+5+scale-room-bank));
   if(!need||b.rounds<4&&R(11)<.35+.3*q+.2*b.access-.2*t){
     if(need){
       const pre=Math.max(16,avg*5+b.gear+room-b.debt);
       b.share*=pre/(pre+need);capital+=need;b.raised=m(b.raised+need);b.rounds++;room+=need;
     }
     b.scope+=inc;credit+=bank;capex+=spend;room+=bank-spend;
   }
 }
 const replace=m(Math.min(wear,Math.max(0,room-1)));
 capex+=replace;room-=replace;
 if(room<0){
   const bridge=m(Math.min(.60-room,Math.max(0,(tech?.40:.29)*gross*(1-.6*t)-b.debt-credit+payback)));
   credit+=bridge;room+=bridge;
 }
 if(room<0&&!L.claim&&b.topups<2&&R(13)<.30+.48*b.risk){
   const extra=m((.45-room)*b.share);
   if(extra<=Math.min(L.cash-3,tech?4:2)){
     L.cash=m(L.cash-extra);b.spent=m(b.spent+extra);b.topups++;drawn+=extra;
     const added=m(extra/b.share);capital+=added;room+=added;
   }
 }
 const payout=m(c(Math.min(profit*(tech?.26:.48),room-(tech?5:3)*scale),0,1e5));
 b.cash=m(room-payout);b.gear=m(b.gear+capex-wear);b.debt=m(priorDebt+credit-payback);
 b.dividend=m(b.share*payout);b.returns=m(b.returns+b.dividend);
 const check=m(prev+profit+wear+capital+credit-capex-payback-payout);
 if(Math.abs(b.cash-check)>.011||b.debt<0||b.gear<0||!(b.share>0&&b.share<=.40))throw Error('enterprise ledger '+[y,check,b.cash,b.debt,b.gear,b.share]);
 b.low=profit<0||b.wage<wageTarget*.65?b.low+1:0;
 b.value=m(Math.max(0,b.cash+b.gear-b.debt+Math.max(0,avg)*(tech?5.7:2.8)));
 b.peak=Math.max(b.peak,b.value);
 // On exhaustion, remaining receivables and equipment are sold before the lender calls the capped guarantee.
 if(b.cash<0||b.low>=3&&b.cash<1.6*scale){
   b.fullClose=+b.full;b.active=false;b.closed=y;b.ageExit=b.age;b.hadBad=+!!L.bad;b.atClose=L.cash;b.debtEnd=b.debt;
   const residual=m(b.cash+b.gear*(tech?.26:.42)-b.debt);
   const guaranteed=m(b.debt*(tech?.18+.17*b.risk:.16+.12*b.risk));
   b.bill=b.called=m(Math.min(guaranteed,Math.max(0,-residual)));
   b.writeoff=b.written=m(Math.max(0,Math.min(b.debt,-residual)-b.bill));
   b.dividend=m(b.dividend+Math.max(0,residual)*b.share);b.value=0;
 }
 if(b.trace)b.trace.push({y,tech,contract,fleet:+fleet,losing,n:b.n,prev,capital,credit,capex,drawn,wear,payback,interest,gross,lost,supplies,overhead,wage:b.wage,tax:b.tax,profit,payout,cash:b.cash,debt:b.debt,gear:b.gear,share:b.share,mark:b.value,bill:b.bill});
}
function job(b,j,y,study){
 if(b.full){
   j.pay=m(b.wage-3);j.secure=b.wage>=7&&(b.active||b.merged===y);
   j.station=b.closed===y?'停业清算':b.launch?'经营技术公司':'经营维修店';return
 }
 if(b.pt&&!study){j.pay=m(j.pay-.9);return}
 const d=y-b.lastFull;
 if(d>=1&&d<=3&&!study&&b.closed&&b.lastFull===b.closed){
   const was=j.pay;
   if(b.search<[0,.43,.21,.08][d]){j.pay=Math.min(j.pay,b.search<.15?-1:1);j.secure=false;j.station=j.pay<0?'待业':'临时维修'}
   else if(j.secure)j.pay=m(j.pay-(4-d)*.55);
   b.lossWage+=was-j.pay;
 }
}
function finish(b,L,y,j){
 if(b.active){if(b.age===5)b.five=1;if(b.age===10)b.ten=1}
 if(b.closed&&y>=b.closed){
   if(L.sale&&!b.soldHome)b.soldHome=y;
   if(y>b.closed&&j.secure&&!b.restart)b.restart=y;
 }
}
function metrics(b,r){
 const kept=b.active&&b.profit.filter(a=>a>0).length>=3&&b.profit.reduce((s,a)=>s+a,0)>0&&b.totalProfit>0;
 const win=b.launch?(b.merged?b.exit>b.spent:kept&&b.value*b.share+b.returns>b.spent):kept&&b.returns-b.spent>=4;
 return {success:+!!win,shopWin:+(!b.launch&&win),companyWin:+!!(b.launch&&win),spent18:b.spent,pay18:b.returns,loss18:b.called,exit18:b.exit,
   start:b.launch,close:b.closed,sold:b.sold,buy:b.merged,expired:b.renewLost,expiredLarge:b.fleetLost,firstBranch:b.firstBranch,fullClose:b.fullClose,age:b.age,five:b.five,ten:b.ten,terms:b.termYears,bids:b.awards,firstContract:b.base,renew:b.renew,stores:b.n,fleet:b.fleet,fundings:b.rounds,
   share:m(100*b.share),annProfit:b.totalProfit,peak:b.peak,book:b.active?b.value:0,full:b.fullYears,saleYear:b.soldHome,
   yearsBack:b.restart?b.restart-b.closed:0,jobLoss:m(b.lossWage),owes:b.debtEnd,unpaid:b.written,buffer:b.atClose,
   bad:r.lyear||0,early:+!!(r.lyear&&r.lyear<=2038),prior:b.hadBad};
}
module.exports={year,init,finish,job,metrics};

load["./enterprise19.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// Investors are matched at closing. All improvements start after closing,
// draw on new seed addresses, expire and never add to the shareholder ledger directly.
const round=n=>Math.round(n*100)/100;
function init(B,options){
 return {mask:options.channels21??7,workshop:B.shopOnly,orderTo:0,techTo:0,manageTo:0,
   offers:0,orders:0,firstOrder:0,firstTech:0,firstManager:0,techYears:0,managerYears:0,
   bonusSales:0,orderYears:0,techCostSaved:0,managerCostSaved:0,
   shortDebt:0,shortDraw:0,shortPaid:0,firstRenewal:0,reviews:0,refused:0,
   guaranteeRate:B.shopOnly?.65:.35};
}
function match(s,B,y,n,kind,amount){
 const draw=j=>B.r(y,122,n*12+j);
 const intensity=kind==='bridge'?.60:kind==='start'||kind==='branch'?1:.86;
 const fit=intensity*Math.min(1,.40+.60*amount/6);
 const shop=s.workshop;
 const ref=draw(0)<fit*(shop?.55:.49);
 const know=draw(1)<fit*(shop?.30:.52);
 const lead=draw(2)<fit*.44;
 if(ref||know||lead)s.offers++;
 if((s.mask&1)&&ref)s.orderTo=Math.max(s.orderTo,y+3+Math.floor(4*draw(3)));
 if((s.mask&2)&&know)s.techTo=Math.max(s.techTo,y+5+Math.floor(5*draw(4)));
 if((s.mask&4)&&lead)s.manageTo=Math.max(s.manageTo,y+4+Math.floor(4*draw(5)));
}
function begin(s,B,y){
 if(!s)return {};
 const tech=s.techTo>=y,manage=s.manageTo>=y;
 if(tech){s.firstTech||=y;s.techYears++}
 if(manage){s.firstManager||=y;s.managerYears++}
 return {tryOrder:s.orderTo>=y,tech,manage};
}
function pipeline(s,u,B,y,tech,local,comp,scale,market,base){
 if(!u.tryOrder)return 0;
 s.orders++;
 const take=.57+.17*(local-1)-.22*(comp-.5)+.07*!!u.manage;
 if(B.r(y,123,1)>take)return 0;
 // Introductions fill spare market and production capacity. Jobs still consume supplies,
 // incur default risk and are subject to the same tax and owner wage as ordinary jobs.
 const possible=(tech?14:4.7)*(.60+.80*B.r(y,123,2))*Math.min(scale,3);
 const extra=round(Math.max(0,Math.min(market-base,possible,(tech?78:26)*scale-base)));
 if(extra>0){s.orderYears++;s.firstOrder||=y;s.bonusSales=round(s.bonusSales+extra)}
 return extra;
}
module.exports={init,match,begin,pipeline};

load["./partner21.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
// All amounts are in 万. Sales and expenses are annual, debt and equipment are closing balances.
const partner=require('./partner21.cjs');
const m=x=>Math.round(x*100)/100, c=(x,l,h)=>Math.max(l,Math.min(x,h));
function init(B,o,opt){
 const base=o.track[9]==='local'&&!o.promises.includes('patent');
 return {p21:B.v21?partner.init(B,opt):null,policy:B.linFinance,legacy:4,totalCredit:0,capGuarantee:0,rejected:0,firstNew:0,
   active:true,share:.40,rounds:0,raised:0,cash:2.8,gear:5,debt:4,term:base?2045:0,base:+base,
   fleet:0,flagship:0,awards:0,termYears:0,renew:0,n:1,launch:0,closed:0,merged:0,sold:0,value:3.8,peak:0,cap:0,comp:0,
   renewLost:0,fleetLost:0,firstBranch:0,fullClose:0,access:B.r(2038,105),quality:B.r(2038,106),talent:B.r(2038,107),risk:B.r(2038,108),
   scope:1,momentum:0,age:0,five:0,ten:0,profit:[],returns:0,exit:0,spent:0,
   shock:0,bill:0,called:0,ageExit:0,soldHome:0,restart:0,lastFull:0,
   totalProfit:0,low:0,writeoff:0,written:0,full:false,topups:0,hadBad:0,atClose:0,debtEnd:0,lossWage:0,
   rev:0,fullYears:0,pt:0,trace:opt.firmTrace?[]:null
 };
}
function year(b,{B,y,o,L,x,ai,rival,t,lead,patent,roll}){
 const R=j=>B.r(y,110,j);
 b.full=false;b.pt=0;b.bill=b.writeoff=b.tax=b.dividend=b.wage=0;
 b.search=R(18);
 if(!b.active)return;
 const prev=b.cash,priorDebt=b.debt;
 let capital=0,credit=0,capex=0,drawn=0;
 // One exclusive source of new outside funding. Retained earnings are always available.
 // A household can choose a policy in advance even if the lender ultimately declines a project.
 const policy=b.policy,s=b.p21,help=partner.begin(s,B,y);
 const localCredit=!!s?.workshop&&policy===3;
 let shortNew=0;
 const willing=policy===3,secured=policy===2;
 function funds(kind,need,asset,j){
   need=m(need);
   if(need<=0)return true;
   const entry=kind==='start',rescue=kind==='bridge',branch=kind==='branch';
   const ceiling=Math.max(0,L.cash-3),price=Math.max(entry?14:4,b.value+2*(patent&&entry));
   let family=0,loan=0,stake=0;
   if(policy===0){
     family=need;
     if(L.claim||family*b.share>Math.min(ceiling,entry?9.5:rescue?2.9:3.8)||
       rescue&&(b.topups>=3||R(13)>.57+.37*b.risk))return false;
   }else if(policy===1){
     const score=c(.33+.21*b.quality+.19*b.access+.13*(x.skill||earnedPrev)+.12*(entry&&patent)+.12*branch-.24*t-.18*rescue,.06,.94);
     if(b.rounds>=4||R(j)>score||need>price*1.6)return false;
     stake=need;
   }else{
     // New equipment can also be pledged. Old non-recourse principal uses collateral first.
     // If the workshop needs another bridge before paying back the last one,
     // the bank reviews its recent profits and credit conditions, even with a guarantor.
     if(localCredit&&rescue&&s.shortDebt>0){
       ++s.reviews;
       const risk=c(.07+.22*t+.11*Math.min(2,b.low)+.13*(b.totalProfit<0)+.08*(x.bank<150),.05,.70);
       if(B.r(y,124,1)<risk){++s.refused;return false}
     }
     const value=Math.max(0,b.gear+capex+asset);
     const used=priorDebt+credit-(rescue||kind==='grow'?payback:0);
     const limit=(secured?.75-.18*t:.92-.18*t)*value+(willing?2+.06*b.rev:0);
     const available=m(Math.max(0,limit-used));
     loan=Math.min(need,available);
     family=m(need-loan);
     if(!loan||(!entry&&family>0)||family*b.share>ceiling||willing&&(L.claim||L.badLast&&y-L.badLast<4))return false;
   }
   const own=m(family*b.share);
   if(own){L.cash=m(L.cash-own);drawn+=own;b.spent=m(b.spent+own);if(rescue)b.topups++}
   if(stake){
     b.share*=price/(price+stake);b.rounds++;b.raised=m(b.raised+stake);
     if(s)partner.match(s,B,y,b.rounds,kind,stake);
   }
   if(localCredit&&rescue&&loan){shortNew=m(shortNew+loan);s.shortDraw=m(s.shortDraw+loan)}
   if(loan)b.totalCredit=m(b.totalCredit+loan);
   if(!b.firstNew)b.firstNew=y;
   credit=m(credit+loan);capital=m(capital+stake+family);return true;
 }
 const earnedPrev=b.profit.length>=2&&b.profit.slice(-2).every(a=>a>0);
 // A joint pilot is not a guaranteed order. A ten-year contract signed in 2036 expires after 2045.
 const withdrawn=b.term>=y&&!!x.failed;if(x.failed)b.term=0;
 const local=c(.45*x.cargo/145+.55*x.spend/100,.52,1.30);
 if(!B.shopOnly&&!b.launch&&y<=2049&&L.cash>=6.5&&!L.claim&&x.skill&&L.secure&&
    roll(10)<(patent?.68:b.term>=y?.46:.19)*(1-.5*t)*c(.39+.36*x.cargo/145-.17*rival,.35,.92)){
   // The conversion budget includes 15 for machinery and 8 for working capital.
   if(funds('start',Math.max(0,23-prev),15,25)){
     b.launch=y;b.age=0;b.five=b.ten=0;b.profit=[];b.totalProfit=0;
     capex+=15;b.scope=1;b.momentum=0;
   }else b.rejected++;
 }
 const tech=!!b.launch;
 b.age++;
 const incumbent=b.term===y-1;const large=b.flagship;
 if(!tech&&b.term<y&&!x.failed&&(incumbent||(y-2039)%3===0)&&
    (incumbent||b.age>1||x.skill)&&!L.claim){
   const chance=c(.010+.37*incumbent+.055*x.skill+.06*x.renew+.025*patent+.14*(b.n>1)+.08*b.quality+
     .06*(b.totalProfit>4)-.12*t-.14*(x.bank<150),.012,.85);
   if(R(2)<chance){b.awards++;b.renew+=+incumbent;b.term=y+3+Math.floor(R(3)*2);
     b.flagship=+(x.skill&&b.totalProfit>=7&&b.n>=2&&R(20)<.13+.44*b.quality+.19*incumbent);}
 }
 const contract=!tech&&b.term>=y;
 const losing=!tech&&(withdrawn||incumbent)&&!contract;
 if(losing){b.renewLost++;if(large)b.fleetLost++;}
 b.termYears+=+contract;const fleet=contract&&b.flagship;b.fleet+=+fleet;
 b.comp=c(.22+.39*rival+.28*R(4)+.13*lead,.12,1);
 const q=(tech?.48*b.quality+.52*b.talent:.72*b.quality+.28*b.access);
 // A branch needs customers, two profitable years, deposits and equipment. Its rent persists if orders fall.
 const earned=b.profit.slice(-2).filter(a=>a>0).length===2;
 if(!tech&&b.n<5&&earned&&b.cash>5&&local>.72&&
    R(5)<c(.012+.09*b.risk+.045*(b.n===1)+.08*b.access-.18*t-.055*(b.n-1),.015,.48)){
   if(funds('branch',Math.max(0,13-prev),10,26)){b.firstBranch||=y;b.n++;capex+=10}
   else b.rejected++;
 }
 b.full=tech||contract||b.n>1;
 if(b.full){b.lastFull=y;b.fullYears++}else b.pt=1;
 const scale=tech?b.scope:b.n;
 const wear=m(b.gear*(tech?.17:.14));
 // Workshop bridge loans amortise faster. Current-year draw never matures the same year.
 const short=localCredit?s.shortDebt:0;
 const due=m(.50*short);
 const payback=m(Math.min(b.debt,.17*b.legacy+(secured?.115:.155)*(b.debt-b.legacy-short)+due+.2*scale));
 const interest=m(b.legacy*(.055+.065*t)+(b.debt-b.legacy)*((willing?.050:.062)+.065*t));
 // Heterogeneous demand, correlated bid risk and a finite addressable market.
 b.momentum=c(.60*b.momentum+(R(6)-.5)*(tech?.49:.34),-.48,.45);
 const cycle=c(1+b.momentum,.5,1.42);
 const change=tech?(.86+.10*patent+.45*(q-.5)+.23*(local-1)+.21*ai-.30*(b.comp-.5)):
     (1+.48*(q-.5)+.28*(local-1)+.06*x.skill-.13*ai-.16*(b.comp-.5));
 b.cap=m(tech?(68+820*b.access**3)*c(1.02+.53*ai-.53*b.comp,.55,1.5):
      (26+137*b.access+.15*x.cargo)*local);
 const order=contract?m((fleet?115:24)*c(.5+.5*x.cargo/145,.64,1.16)):0;
 const regular=Math.min(b.cap,(tech?57.5:(b.age<=3?15.9:b.age<=8?18.0:20.8)+Math.min(3,b.n-1)*3.2)*scale*cycle*change);
 const extra=partner.pipeline(s,help,B,y,tech,local,b.comp,scale,b.cap,regular);
 const gross=m(regular+extra+order);
 const event=R(7)<(tech?.105+.065*b.comp:.104+.062*b.comp);
 b.shock+=+event;
 // A deposit covers part of non-payment. It is included in sales, never added as an extra inflow.
 const deposit=tech?.23:.30;
 const rawLoss=m(event?gross*(.26+.38*R(8))*(1-deposit):0);
 const lost=help.manage?m(rawLoss*.70):rawLoss;
 b.rev=m(gross-lost);
 // The first renewal of workshop certification requires retraining and a diagnostic equipment lease.
 const upgrade=tech?(b.age>4&&R(19)<.070+.055*b.comp?m(scale*(9+14*R(21))):0):
   (b.age>=5&&b.age<=9&&R(19)<.35?m((2.3+3.9*R(21))*(x.skill?.88:1.10)):0);
 const normalSupplies=m(gross*(tech?.34+.018*(scale-1)/scale:.41));
 const normalOverhead=m(tech?5.3+17.85*scale+upgrade:8.25*scale+upgrade+(losing?(large?6.5:1.9):0)+(contract?(fleet?36:4.6):0)+(b.n>1?1.8:0));
 const supplies=help.tech?m(normalSupplies*(tech?.855:.90)):normalSupplies;
 const overhead=m(normalOverhead-(help.tech?.30*upgrade:0)-(help.manage?.055*(normalOverhead-upgrade):0));
 if(s){
   if(help.tech)s.techCostSaved=m(s.techCostSaved+normalSupplies-supplies+.30*upgrade);
   if(help.manage)s.managerCostSaved=m(s.managerCostSaved+rawLoss-lost+.055*(normalOverhead-upgrade));
 }
 const wageTarget=b.full?8.6:0;
 const available=prev+capital+credit-capex+b.rev-supplies-overhead-interest;
 b.wage=m(c(available-payback,0,wageTarget));
 const before=m(b.rev-supplies-overhead-interest-wear-b.wage);
 b.tax=m(Math.max(0,before)*.16);
 const profit=m(before-b.tax);
 b.profit.push(profit);if(b.profit.length>5)b.profit.shift();
 b.totalProfit=m(b.totalProfit+profit);
 const avg=b.profit.reduce((s,n)=>s+n,0)/b.profit.length;
 let room=available-b.wage-payback-b.tax;
 // Reinvestment is optional. Banks tighten credit under stress. Equity is priced before the new money arrives.
 if(tech&&profit>0&&gross>.72*scale*55&&b.cap>Math.max(gross*1.1,scale*55)&&R(9)<.20+.26*q+.17*b.access){
   const inc=Math.min(scale*(.16+.42*R(10)),b.cap/55-scale);
   const spend=m(inc*32),need=m(Math.max(0,spend+5+scale-room));
   if(funds('grow',need,spend,11)){b.scope+=inc;capex+=spend;room+=need-spend}
   else b.rejected++;
 }
 const replace=m(Math.min(wear,Math.max(0,room-1)));
 capex+=replace;room-=replace;
 if(room<0){
   const need=m(.6-room);
   if(funds('bridge',need,0,27))room+=need;
   else b.rejected++;
 }
 const payout=m(c(Math.min(profit*(tech?.26:.48),room-(tech?5:3)*scale),0,1e5));
 b.cash=m(room-payout);b.gear=m(b.gear+capex-wear);b.debt=m(priorDebt+credit-payback);
 b.dividend=m(b.share*payout);b.returns=m(b.returns+b.dividend);
 // Proportional amortization never converts the inherited loan to a personal guarantee.
 // Pay the short instalment first, then amortise the rest pro rata.
 if(short>0){
   const pool=priorDebt-short, paid=Math.min(pool,Math.max(0,payback-due));
   b.legacy=m(pool>0?b.legacy*(pool-paid)/pool:0);
   s.shortDebt=m(Math.max(0,short-payback+paid));
   s.shortPaid=m(s.shortPaid+short-s.shortDebt);
   s.firstRenewal||=y;
 }else b.legacy=m(Math.min(b.debt,priorDebt>0?b.legacy*(priorDebt-payback)/priorDebt:0));
 if(localCredit){
   s.shortDebt=m(s.shortDebt+shortNew);
   if(s.shortDebt<0||s.shortDebt+b.legacy>b.debt+.001||Math.abs(s.shortPaid+s.shortDebt-s.shortDraw)>.001)throw Error('short principal');
 }
 const exposed=willing?m((b.debt-b.legacy)*(s?s.guaranteeRate:.35)):0;
 b.capGuarantee=Math.max(b.capGuarantee,exposed);
 const check=m(prev+profit+wear+capital+credit-capex-payback-payout);
 if(Math.abs(b.cash-check)>.011||b.debt<0||b.gear<0||!(b.share>0&&b.share<=.40))throw Error('enterprise ledger '+[y,check,b.cash,b.debt,b.gear,b.share]);
 b.low=profit<0||b.wage<wageTarget*.65?b.low+1:0;
 b.value=m(Math.max(0,b.cash+b.gear-b.debt+Math.max(0,avg)*(tech?5.7:2.8)));
 b.peak=Math.max(b.peak,b.value);
 // On exhaustion, remaining receivables and equipment are sold before the lender calls the capped guarantee.
 if(b.cash<0||b.low>=3&&b.cash<1.6*scale){
   b.fullClose=+b.full;b.active=false;b.closed=y;b.ageExit=b.age;b.hadBad=+!!L.bad;b.atClose=L.cash;b.debtEnd=b.debt;
   const residual=m(b.cash+b.gear*(tech?.26:.42)-b.debt);
   const guaranteed=exposed;
   b.bill=b.called=m(Math.min(guaranteed,Math.max(0,-residual)));
   b.writeoff=b.written=m(Math.max(0,Math.min(b.debt,-residual)-b.bill));
   b.dividend=m(b.dividend+Math.max(0,residual)*b.share);b.value=0;
 }
 if(policy!==3&&b.bill||policy!==1&&b.rounds||policy<2&&b.totalCredit||b.bill>exposed||b.legacy<0||b.legacy>b.debt)
   throw Error('crossed financing ledgers');
 if(b.trace)b.trace.push({y,policy,exposed,short:s?.shortDebt||0,extra,techHelp:!!help.tech,managed:!!help.manage,legacy:b.legacy,tech,contract,fleet:+fleet,losing,n:b.n,prev,capital,credit,capex,drawn,wear,payback,interest,gross,lost,supplies,overhead,wage:b.wage,tax:b.tax,profit,payout,cash:b.cash,debt:b.debt,gear:b.gear,share:b.share,mark:b.value,bill:b.bill});
}
const {job,finish,metrics}=require('./enterprise19.cjs');
module.exports={year,init,finish,job,metrics};

load["./enterprise20.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
// Offline research derivative of Beixi simulation b4a6a8b2. No browser, saves, rendering or remote state.
'use strict';
let B;
function bind(model){B=model}
// ---- world
'use strict';
const renewalLine=s=>s.edition>=5?165:150;
const names={jobs:'本港岗位',fund:'市财政',cap:'年运力',cash:'林家结余',bank:'港企现金',share:'周家持股',price:'购房首付',debt:'港企贷款本息',loan:'周转款本息'};
const unit={jobs:'个',cap:'万吨',share:'%',price:'万',cash:'万',bank:'万',fund:'万',debt:'万',loan:'万'};
const parties=['港湾党','新航党'];
const roles=[
 {name:'沈 岚',short:'沈岚',job:'北汐市长',tag:'港湾党 · 现任',aim:'赢得连任。兑现承诺后，市政府没有欠债，本港至少留住 950 个岗位。'},
 {name:'林 川',short:'林川',job:'理货员家庭',tag:'起初净资产后 10%',aim:'选后住进自住房，留足 3 万应急金，还清首付借款。'},
 {name:'周 砚',short:'周砚',job:'港口大股东',tag:'起初净资产前 10%',aim:'选后周家持股超过 50%，还清港企贷款本息，并留下至少 600 万现金。'}
];
const start=(edition=2)=>({edition,jobs:1000,cap:100,fund:1000,cash:4,bank:720,share:56,price:18,party:0,debt:0,loan:0,
 station:'理货员',house:'租房',auto:-1,training:false,union:false,contract:false,team:false,skill:false,coop:false,employed:true,
 track:[],votes:[]});
const withDelta=(s,d)=>{let r={...s};for(const [k,v] of Object.entries(d)){if(k in names)r[k]+=v;else r[k]=v}if(s.edition>=4){r.cash=cent(r.cash);r.loan=cent(r.loan)}return r};
const apply=(s,o)=>({...withDelta(s,o.d),track:[...s.track,o.id]});
const plus=n=>(n>0?'+':'')+(Math.round(n*100)/100);
const signed=(k,n)=>plus(n)+(k==='share'?' 个百分点':unit[k]);

// ---- vote
'use strict';
const judge=(s,t)=>[
 [['港湾党连任',s.party===0],['岗位至少 950 个',s.jobs>=950],['市政府没有欠债',s.fund>=0]],
 [['买下自住房',s.house==='自住房'],['留下 3 万应急金',s.cash>=3],s.edition===7&&s.flow?.repay>0?['不靠透支还清周转款',s.loan===0&&s.cash>=0&&!s.lin?.claim]:['还清周转款',s.loan===0&&!s.lin?.claim]],
 [['周家持股超过 50%',s.share>50],['港企现金至少 600 万',s.bank>=600],['结清到期债务',s.debt===0]]
][t];
const ballot=(s,t)=>{
 if(s.edition>=3)return election3(s,t);
 const sizes=[[10,79,10],[10,80,9],[9,80,10]][t];
 const ip=s.party? -1:1;
 const trust=(s.jobs-970)*.047+(s.cap-110-t*13)*.21+(s.fund-500+t*165)*.006-5.3-t*2.35;
 const frac=[.34+ip*((s.bank-560)*.00018+(s.cap-105-15*t)*.002),.50+ip*trust/80,.69+ip*((s.jobs-970)*.0011+(s.union?.08:0)+(s.cash-5)*.003)];
 const counts=frac.map((f,i)=>Math.max(1,Math.min(sizes[i]-1,Math.round(sizes[i]*f))));
 const total=counts.reduce((a,b)=>a+b,0);
 const pay=Math.min(2,s.loan);
 const tickets=[
 {title:'港湾党',slogan:'用市政订单保就业',desc:'市政府拿出 260 万购买社区服务，增加 60 个长期岗位。林家得到 2 万补贴。'+(pay?'其中 '+pay+' 万直接还周转款。':''),d:{fund:-260,jobs:60,cash:2-pay,...(pay?{loan:-pay}:{})}},
 {title:'新航党',slogan:'为港口减税，换取扩建',desc:'市政府退还 180 万企业税款，港企现金增加 180 万。作为交换，企业开放备用泊位，年运力增加 8 万吨。',d:{fund:-180,cap:8,bank:180}}
 ];
 return {counts,sizes,total,tickets};
};
const elect=(s,t,p)=>{
 let b=ballot(s,t),a=b.total+Number(p===0),winner=a===50?1-s.party:Number(a<50);
 let group=b.counts.slice();if(p===0)group[[1,2,0][t]]++;
 let v=withDelta(s,b.tickets[winner].d);v.party=winner;
 let result={group,choice:p,a,winner,inc:s.party,check:judge(v,t),pivot:b.total===50-s.party};
 if(s.edition>=3)result.before=standing(s);
 return {...v,votes:[...s.votes,result]};
};
const explain=(s,t)=>[
 '你是港湾党市长沈岚。四年里，每年拍板一件事。任期结束，全市 100 人投票。账本、法案和选举结果都会带到下一届。',
 '你离开市政厅，成了林川。'+(s.auto===0?'当年你批准了自动化改造。现在，你成了被裁掉的理货员之一。':'你当年的决定让自己保住了理货员的工作。')+'上一届的土地决定把买房首付定在了 '+s.price+' 万。'+(s.training?'免费技校还留着你的名额。':s.apprentice?'当年留下的学徒资格可以用上。':'如果想学维修，现在得自己交学费。'),
 '你接过周家的公章，成了周砚。'+(s.union?'林川签的集体合同规定，外包要多付 240 万。':'没有集体合同，你有权直接把岗位外包。')+(s.coop?'工友们的维修合作社也在等你的订单。':'当年那间修理铺没开起来，本地少了一个合作伙伴。')+'接手时，公司账上'+(s.bank<0?'已透支 '+(-s.bank):'还有 '+s.bank)+' 万。'
][t];

// ---- life
'use strict';
// A separate ruleset keeps local first-edition campaigns exactly reproducible.
const rentFor=s=>(s.edition===3||s.edition>=5)?homeRent(s):s.price===12?2:s.price===22?4:3;
const mortgageFor=s=>(s.edition===3||s.edition>=5)?homeMortgage(s):s.price===12?2:4;
const housingCost=s=>s.house==='自住房'?mortgageFor(s):rentFor(s);
const housingBill=s=>(s.house==='自住房'?'房贷':'房租')+'每年 '+housingCost(s)+' 万';
const money=n=>n<0?'透支 '+(-n)+' 万':'结余 '+n+' 万';
const hiredAway=s=>s.track[5]==='route'&&!s.coop&&!s.exclusive;
const onCall=s=>!s.skill&&(s.auto===0||!s.contract||s.track[4]==='away')&&!s.union;
const netText=n=>n<0?'要动用 '+(-n)+' 万积蓄':n===0?'刚好收支相抵':'能存 '+n+' 万';
const secondPay=s=>s.coop?(s.contract?10:6):s.exclusive?2:hiredAway(s)?4:s.skill?6:s.union?4:onCall(s)?1:4;
// "pay" is the household's available income after nonhousing essentials.
// Any one-off award or debt settlement is accounted for separately.
function jobFor(s,n){
 const job=(station,pay,why,secure=true)=>({station,pay,why,secure});
 const out=s.track[9]==='out',local=s.track[9]==='local';
 const right=s.skill?'有维修证':'没有维修证';
 if(s.edition>=5&&n>=12&&s.redeployed)return job('机电维修技师',s.renew?6:5,'夜校结业后转入设备检修。');
 if(hiredAway(s))return job('邻港外运领班',5,'2032 年你带队去了邻港，本港的合同不再决定你的收入。');
 if(n>=9&&s.coop&&local)return job('合作社长期技师',7,'2033 年凑出来的修理铺拿到了十年维修合同。');
 if(n>=10&&s.renew===false){
  if(n===11&&s.track[11]==='workers')return job('返聘维修工',4,'员工持股方案新设的岗位，给了林川一份返聘合同。');
  if(s.skill)return job('上门维修',3,'船东只留了短单，维修证还能换来上门零活。',false);
  if(s.coop)return job('修理铺散工',1,'修理铺没拿到设备合同，主航线又旁落，只剩街坊的小活。',false);
  return job('待业',0,'船东只肯签短期合同。林川没有维修证，码头没留用他。',false);
 }
 if(n>=9&&out){
  if(s.skill)return job('设备巡检员',4,'装卸已经外包，林川凭维修证转做设备巡检。');
  if(n>=10&&s.track[10]==='hire')return job('夜班理货员',4,'2037 年增开的夜班让林川重回码头。');
  if(n===11&&s.track[11]==='workers')return job('返聘理货员',4,'员工方案给林川留了一个返聘名额。');
  if(n>=10)return job('临时装卸工',1,'货轮回来了，装卸合同却握在外地公司手里，只能按天接活。',false);
  return job('待业',0,'装卸外包，林川'+right+'，暂时没活干。',false);
 }
 if(n>=9&&s.track[9]==='in'&&s.skill)return job('技术班长',7,'港企自建技术队，林川拿着当年的证书回来带班。');
 if(n>=10&&s.renew)return job(s.skill?'维修技师':'长约理货员',s.skill?6:5,'船东签了长期合同，码头又能保证工人全年都有活干。');
 if(s.coop)return job('修理铺合伙人',s.contract?4:2,'维修合作社靠小订单维持，能不能稳定下来要看设备招标。',false);
 if(s.skill)return job('维修技师',s.contract?6:5,'当年拿到的维修证给林川留了一份技术岗。');
 if(s.union)return job('夜班工人代表',4,'集体合同保住了装卸班，工时有保障。');
 if(onCall(s))return job('临时理货员',2,'临时工没有保底工时，干一天算一天。',false);
 return job('在岗理货员',4,'主航线留在了本港，理货员有了稳定的工作。');
}

// ---- chance
'use strict';
// A separate stream per year and event. Opening a dialog or replaying an
// earlier decision never consumes a draw. Replaying a different option in
// the same year reuses the shock, not the outcome.
function newSeed(){return Math.floor(Math.random()*4294967296)}
function draw(seed,stream){
 let x=(seed+Math.imul(stream+1,0x9e3779b9))|0;
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296;
}
const band=u=>u<.1?-2:u<.3?-1:u<.7?0:u<.9?1:2;
const clip=(x,l,h)=>Math.max(l,Math.min(x,h));
const districts=['前 10%','中间 80%','后 10%'];
const opinionWeights=[
 {bank:.00023,debt:-.00017,cap:.0023,fund:.00004},
 {jobs:.00059,cap:.0020,fund:.00012,price:-.0030},
 {jobs:.00082,cash:.007,loan:-.007,price:-.008,union:.065}
];
const civicWeights=[
 {bank:.00019,debt:-.00017,cargo:.002,fund:.000035,profit:.00035},
 {jobs:.00046,cargo:.0013,fund:.00010,price:-.0020,spend:.002,pop:.0016,per:.028},
 {jobs:.00073,spend:.0025,price:-.006,union:.065,per:.085}
];
const opinionAttrs=['港企经营','岗位和市政收支','工作和居住保障'];
function standing(s){
 return {...(s.edition>=4?{cargo:s.eco.cargo,spend:s.eco.spend,pop:s.eco.pop,profit:s.eco.profit,per:s.eco.per}:{}),bank:s.bank,debt:s.debt,cap:s.cap,fund:s.fund,jobs:s.jobs,price:s.price,cash:s.cash,loan:s.loan,union:Number(s.union)};
}
const dotShift=(x,y,w)=>Object.keys(w).reduce((a,k)=>a+(x[k]-y[k])*w[k],0);
function sentiment(s,t){
 // Credit this administration for changes since its election, including its
 // campaign promise. Keep a smaller, persistent effect for inherited conditions.
 let now=standing(s),initial=standing(s.edition>=4?launch4(0):start(3)),before=s.votes[t-1]?.before||initial;
 let incumbent=s.party?-1:1;
 return (s.edition>=4?civicWeights:opinionWeights).map((w,i)=>{
  const change=dotShift(now,before,w),legacy=dotShift(before,initial,w);
  const hurdle=[.017,.006,.003][i]*t;
  return clip([.34,.50,.66][i]+incumbent*(change+.32*legacy-hurdle),.08,.92);
 });
}
function election3(s,t){
 const sizes=[[10,79,10],[10,80,9],[9,80,10]][t],f=sentiment(s,t);
 let stream=200+t*100;
 const counts=sizes.map((size,i)=>Array.from({length:size},()=>+(draw(s.seed,stream++)<f[i])).reduce((a,b)=>a+b,0));
 const z=band(draw(s.seed,100+t)),aid=2+Math.sign(z),pay=Math.min(aid,s.loan);
 const tickets=[
  {title:'港湾党',slogan:'用市政订单保就业',pitch:'市财政预计支出 220–300 万，新增约 40–80 个岗位。林家可得约 1–3 万，先抵周转款。',desc:'市财政支出 '+(260+20*z)+' 万，新增 '+(60+10*z)+' 个岗位。林家得到 '+aid+' 万。'+(pay?'其中 '+pay+' 万直接还周转款。':''),d:{fund:-260-20*z,jobs:60+10*z,cash:aid-pay,loan:-pay}},
  {title:'新航党',slogan:'为港口减税，换取扩建',pitch:'预计退还港企 140–220 万税款，年运力有望增加 4–12 万吨。',desc:'市政府退还港企 '+(180+20*z)+' 万，启用备用泊位后年运力增加 '+(8+2*z)+' 万吨。',d:{fund:-180-20*z,bank:180+20*z,cap:8+2*z}}
 ];
 if(s.edition>=4){
  tickets[1].slogan='补助扩建，开放备用泊位';
  tickets[1].pitch='预计补助港企 140–220 万，年运力有望增加 4–12 万吨。企业税率保持不变。';
  tickets[1].desc=tickets[1].desc.replace('退还港企','拨给港企扩建补助 ');
  if(t===0){
   tickets[0].pitch=tickets[0].pitch.replace('林家','低收入工人家庭').replace('，先抵周转款','');
   tickets[0].desc=tickets[0].desc.replace('林家','低收入工人家庭');
  }
 }
 return {counts,sizes,total:counts.reduce((a,b)=>a+b,0),tickets};
}
function leaning(p){
 const gap=Math.abs(p-.5);
 return gap<.028?'两党胶着':parties[+(p<.5)]+(gap<.055?'略占上风':gap<.105?'可能过半':'过半希望较大');
}
function pollView(s,t,log,open=false){
 const modern=s.edition>=3;
 const f=modern?sentiment(s,t):(()=>{let b=ballot(s,t);return b.counts.map((v,i)=>v/b.sizes[i])})();
 const head=leaning((f[0]+8*f[1]+f[2])/10);
 const recent=log.slice(Math.max(0,5*t-1));
 const group=(w,i)=>{
  const rows=recent.map(l=>{
   const source=s.edition>=4?standing(log[log.indexOf(l)-1]?.s||launch4(0)):null;
   const movement=k=>source?cent(standing(l.s)[k]-source[k]):Number(l.d[k]||0);
   const factors=Object.entries(w).map(([k,a])=>({k,val:movement(k),score:a*movement(k)})).filter(c=>c.score).sort((a,b)=>Math.abs(b.score)-Math.abs(a.score));
   return {l,factors,sum:factors.reduce((z,c)=>z+c.score,0)};
  }).filter(r=>Math.abs(r.sum)>.00001).sort((a,b)=>Math.abs(b.sum)-Math.abs(a.sum));
  let chosen=rows.slice(0,1);if(rows[1])chosen.push(rows.find(x=>x.sum*rows[0].sum<0)||rows[1]);
  const why=chosen.map(({l,factors,sum})=>{
    const cause=factors.filter(x=>x.score*sum>0).slice(0,2).map(({k,val})=>k==='union'?'工人签下集体合同':(names[k]||({cargo:'货运量',spend:'消费指数',pop:'人口指数',profit:'经营利润',per:'户均分红'})[k])+(names[k]?signed(k,val):plus(val)+(k==='cargo'?'万吨':['profit','per'].includes(k)?'万':'点'))).join('、');
    return '<div><em>'+(sum>0?'给现任加分':'给现任减分')+'</em>'+l.year+'「'+l.title+'」'+cause+'。</div>';
  }).join('');
  return '<section><strong>'+districts[i]+' 家庭</strong> · '+leaning(f[i])+'<small>在意'+opinionAttrs[i]+'</small>'+(why||'<div>本届还没有直接影响这组家庭的决定。</div>')+'</section>';
 };
 return '<div class="forecast"><strong>选前民调　'+head+'</strong><details'+(open?' open':'')+'><summary>哪些决定影响了民意？</summary><p>现任是'+parties[s.party]+'。较富家庭原本偏向新航党，较穷家庭偏向港湾党，中间家庭最可能摇摆。'+(modern?'选民也会看上届留下的家底。民调反映倾向，投票仍有变数。':'本局沿用旧版计票规则。')+'</p>'+(s.edition>=4?civicWeights:opinionWeights).map(group).join('')+'</details></div>';
}
const homeRent=s=>s.edition>=4?(s.eco.fixedRent??s.eco.rent):s.price<=14?2:s.price>=21?4:3;
const homeMortgage=s=>s.edition>=4?(s.eco.fixedMortgage??s.eco.mtg):s.price<=14?2:s.price>=21?5:4;
function jobOdds(s,n,id){
 if(s.edition>=5&&n>=12&&s.redeployed){
  const p=clip(labor4(s,n,id,.79+(s.jobs-1000)/1800+(s.renew?.035:-.09)-(s.station==='待业'?.11:0),false),.26,.94);
  return {p,miss:(1-p)*.28};
 }
 const outside=id==='away'||id==='route'||(hiredAway(s)&&!['repair','bonus'].includes(id));
 const special=s.apprentice&&id==='work';
 const supported=id==='union'||s.union&&s.track[9]!=='out';
 const service=s.coop&&s.track[9]==='local';
 const route=n>=10?s.renew:s.contract;
 const out=s.track[9]==='out'&&!s.skill&&!outside;
 let p=.57+(route?.13:-.11)+clip((s.jobs-980)/1250,-.14,.1);
 if(s.auto===0&&!s.skill)p-=.16;
 if(s.skill)p+=.15;
 if(supported)p+=.12;
 if(s.station==='待业')p-=.13;
 if(out)p-=.28;
 if(n>=10&&s.track[10]==='hire')p+=.14;
 if(id==='workers')p+=.13;
 if(s.coop&&n<9)p-=.05;
 if(outside)p=s.contract?.52:.74;
 if(special)p=.85;
 if(service)p=.94;
 if(id==='bonus')p=.86;
 if(s.exclusive&&n===7)p=.84;
 if(s.edition>=4)p=labor4(s,n,id,p,outside);
 p=clip(p,.08,.94);
 return {p,miss:(1-p)*(out?.65:supported||s.skill?.28:.48)};
}
function workYear(s,n,id,u){
 let {p,miss}=jobOdds(s,n,id);
 if(n>=12&&s.extraRisk){
  const cut=Math.min(p-.06,s.extraRisk);
  p-=cut;miss+=cut*.46;
 }
 if(n>=12&&s.gapTrial){
  const cut=Math.max(0,Math.min(.08,p-.08));p-=cut;miss+=cut/3;
 }
 return u<miss?0:u<1-p?1:2;
}
function wages(s,n,id,z,level,d){
 const isAway=id==='away'||id==='route'||(hiredAway(s)&&!['repair','bonus'].includes(id));
 const role=id==='union'?'工人代表':id==='route'?'外运领班':id==='away'?'外港司机':id==='lead'?(s.skill?'维修组长':'计件工'):id==='bonus'?'港企签约工':id==='work'&&s.apprentice?'带薪学徒':id==='work'?'理货员':s.coop?'修理铺合伙人':s.exclusive?'港企签约工':isAway?'外运领班':s.skill?'维修技师':s.union?'工人代表':'理货员';
 const high=s.skill||isAway||s.coop;
 const net=level===0?-3:level===1?-1+Math.sign(z):(id==='union'||id==='work'&&s.apprentice||s.exclusive?1:high?3:2)+z;
 d.station=level===0?'待业':level===1?'零工 · '+role:role;
 d.secure=level===2;
 d.employed=level>0&&!isAway;
 return net;
}
function companyYear(s,n,id,z,level,d){
 const f=apply(s,{id,d}),job=jobFor(f,n);
 const cost=housingCost(f),repay=n===11?s.loan:0,award=d.cash||0;
 const stable=level===2,off=level===0;
 let station=off?'待业':stable?(job.station==='待业'?'转岗理货员':job.station):'按天接活';
 const pay=off?-1:stable?clip(job.pay,4,6)+Math.sign(z):1+Math.sign(z);
 const why=(hiredAway(f)?'林川能干多少天，得看邻港车队接了多少单。':f.coop&&f.track[9]==='local'?'修理铺有了长期订单。':n>=10&&!f.renew?'船东只留了短单。':n>=9&&f.track[9]==='out'?'装卸外包，'+(f.skill?'有证可以竞争巡检岗。':'本港的空缺变少了。'):f.skill?'维修证让林川能申请技术岗。':f.union?'集体合同保留了夜班。':'本地用工随订单起落。')+
 (off?'这一年没等到录用。':stable?'这一年都有活干。':'只接到零星的活。');
 d.station=station;d.cash=pay-cost+award-repay;d.secure=stable;d.employed=!off&&!hiredAway(f);
 d.flow={station,pay,why,secure:stable,cost,award,repay,net:d.cash};
 return why+' 扣除基本生活费后'+(pay<0?'还缺 '+(-pay):'余 '+pay)+' 万，'+housingBill(f)+'。'+(award?'另领 '+award+' 万。':'')+(repay?'归还周转款 '+repay+' 万。':'')+'林家本年净变化 '+plus(d.cash)+' 万。';
}

// ---- decisions
'use strict';
function resolveYear(s,n,id,z,u,change={}){
 let d={},after='',bill='';
 const j=Math.sign(z);
 if(n===0){
  if(id==='robot')d={jobs:-180+15*z,cap:32+3*z,fund:-240+20*z,bank:-260+20*z,auto:0,station:'待岗',employed:false};
  if(id==='mixed')d={jobs:-60+10*z,cap:18+2*z,fund:-360+20*z,bank:-160+15*z,auto:1};
  if(id==='slow')d={cap:6+z,bank:-80+10*z,auto:2};
  after=d.auto?'林川保住了工作。':'林川失去了固定工作。';
  after+=' 年运力达到 '+(s.cap+d.cap)+' 万吨。';
 }
 if(n===1){
  if(id==='school'){d={training:true,fund:-280+20*z,jobs:40+10*z,cap:4+z};after='林川拿到免学费的报名单。上课那年，家里的日常开销还得自己想办法。'}
  if(id==='grant'){d={fund:-220-20*z,cash:4+j};after='林家领到 '+d.cash+' 万补贴。想拿维修证，还得另外找学校。'}
  if(id==='crew'){d={bank:-200-20*z,jobs:80+10*z,apprentice:true};after='码头招收学徒。凭原来的工牌，林川可以优先参加带薪实训。'}
 }
 if(n===2){
  if(id==='housing')d={price:-6-j,fund:-320+20*z,jobs:40+5*z};
  if(id==='market')d={price:4+j,fund:260+30*z};
  if(id==='yard')d={cap:6+z,jobs:20+5*z,fund:60+10*z};
  const f=withDelta(s,d);
  after='小户型首付定在 '+f.price+' 万。2035 年起，长租每年 '+rentFor(f)+' 万，买房每年还贷 '+mortgageFor(f)+' 万。';
 }
 if(n===3){
  const cap=id==='rail'?20+3*z:id==='private'?10+2*z:0,win=s.cap+cap>=124;
  d={cap,contract:win,jobs:(win?80:-60)+10*z,bank:(win?320:-100)+20*z-(id==='private'?260:0),fund:(win?280:-80)+20*z-(id==='rail'?420:0)};
  after='验收时年运力 '+(s.cap+cap)+' 万吨。'+(win?'主航线留在北汐，码头又开始招人了。':'没到 124 万吨，主航线去了邻港。');
 }
 if(n>0&&n<=3&&s.auto===0){
  const deficit=1-Math.sign(band(draw(s.seed,60+n)));
  d.cash=(d.cash||0)-deficit;bill='待岗接零活，林家今年'+(deficit?'动用 '+deficit+' 万积蓄。':'收支相抵。');
 }
 if(n>=4&&n<=7){
  if(id==='learn'){
   d={skill:true,station:'持证待聘',cash:-(s.training?0:4)-2+j,employed:true,secure:false};
   after='维修证到手了。学校把简历送进港口，能否找到正式工作，还得等下一轮招聘。';
  }else if(id==='repair'){
   d={cash:-3+j,coop:true,station:'合作社股东',jobs:30+5*z,cap:4+z,employed:true,secure:false};
   after='林川和工友合伙做生意。第一年得垫钱，明年能不能接到订单还说不准。';
  }else{
   const level=workYear(s,n,id,u);
   let net=wages(s,n,id,z,level,d);
   if(id==='work'&&s.apprentice){d.skill=true;d.employed=true;after='实训结束，拿到了维修证。'}
   if(id==='union'){d.bank=-120+10*z;d.union=true;after='夜班保住了。公司以后外包，必须给工友补偿。'}
   if(id==='lead'||id==='route'){d.bank=100+10*z;d.jobs=-80+10*z;if(id==='route')d.cap=-6+z;after='夜班撤了。'+(id==='route'?'外运队在邻港接活。':'港企节省了一笔夜班开支。')}
   if(id==='overtime'&&level===2)net+=1;
   if(id==='bonus'){d.exclusive=true;d.bank=-100-10*z;net+=3+j;after='公司付了签约金。明年即使有稳定工作，工资也按较低的标准发。'}
   if(s.coop&&n===7)net+=2+z;
   d.cash=net;
   bill='林川 · '+d.station+'。'+(level===0?'这一年没找到工作。':level===1?'工时不足，只能按天领钱。':'这一年有稳定工作。')+'扣除日常开支，住房决定前收支 '+plus(net)+' 万。';
   if(n<7)bill=bill.replace('住房决定前','');
   if(n===7){
    const principal=Math.max(0,s.edition>=4?Math.ceil(s.price+3-s.cash):s.price+3-s.cash);
    d.house=id==='rent'?'长租房':'自住房';
    if(id==='rent'){
     d.cash-=2;d.jobs=40+5*z;after='花 2 万加入租户互助会，锁定五年租金。';
    }else{
     d.cash-=s.price;
     if(id==='advance'){d.cash+=principal;d.loan=principal+2-j}
     after='首付 '+s.price+' 万已转为房屋权益。'+(d.loan?'借了 '+principal+' 万，2038 年到期本息 '+d.loan+' 万。':'没有额外借款。');
    }
   }
   if(!after){after=bill;bill=''}
  }
 }
 if(n===8){
  if(id==='sell'){d={bank:480+40*z,share:-8};after='新股东进了董事会。周家的持股比例下降了。'}
  if(id==='loan'){d={bank:380+20*z,debt:440+20*z};after='借款到账，2038 年到期本息 '+d.debt+' 万。'}
  if(id==='save'){d={bank:20*z};after='董事会决定自筹，账上只记本年经营盈亏。'}
 }
 if(n===9){
  if(id==='out')d={cap:30+3*z,bank:-140+20*z-(s.union?240:0),jobs:-160+15*z,cash:s.union?3+j:0};
  if(id==='in')d={cap:24+3*z,bank:-320+20*z,jobs:30+10*z};
  if(id==='local')d={cap:18+2*z,bank:-190+15*z,jobs:60+10*z,cash:4+j};
  if(s.bank+d.bank+(change.bank||0)<0){d.bank+=400;d.share=-6;after='现金不够，银行注资 400 万，周家让出 6 个百分点的股份。'}
  after+=(id==='out'&&s.union?'集体合同生效，港企支付了 240 万补偿。':'')+'改造后年运力 '+(s.cap+d.cap)+' 万吨。';
 }
 if(n===10){
  const cap=id==='rentgear'?22+3*z:id==='hire'?10+2*z:0,win=s.cap+cap+(s.v111?(change.cap||0):0)>=renewalLine(s);
  d={cap,renew:win,jobs:(id==='hire'?70:0)+(win?60:-60)+10*z,bank:(win?620:160)+40*z-(id==='hire'?160:id==='rentgear'?260:0),fund:(win?200:40)+15*z};
  after='验收时年运力 '+(s.cap+cap+(s.v111?(change.cap||0):0))+' 万吨。'+(win?'船东签了长约，新一批货轮下月进港。':'船东把主单给了邻港，北汐只能接短单。');
 }
 if(n===11){
  d={debt:-s.debt,loan:-s.loan,bank:-s.debt+30*z};
  if(id==='buyback'){d.bank-=360;d.share=4;after='股权回购完成。'}
  if(id==='workers'){d.bank-=120;d.jobs=80+10*z;d.cash=3+j;d.share=-4;after='员工代表第一次坐上了董事席。'}
  if(id==='reserve')after='股东名册没有变化。';
  after+='周家持股 '+(s.share+(d.share||0)+(B.v16?(change.share||0):0))+'%。'+(s.debt?'港企还清本息 '+s.debt+' 万。':'');
 }
 if(n>=8){
  for(const [k,v] of Object.entries(change))d[k]=(d[k]||0)+v;
  const f=apply(s,{id,d});
  bill=companyYear(s,n,id,z,workYear(f,n,id,u),d);
 }
 return {d,after,bill};
}

// ---- outlook
function prosperity(h){
 if(h.s.edition>=4)return prosperity4(h);
 const s=h.s,begin=start(3);
 // Model annual volume as constrained by both orders and effective capacity.
 const demand=88+(s.contract?12:-5)+(s.renew?42:0)+4*band(draw(s.seed,120));
 const cargo=Math.min(s.cap,demand),base=88;
 const zhou=(p,q)=>Math.round(p.share*.01*Math.max(0,p.bank-p.debt+q*12+p.cap*4));
 const equity=s.house==='自住房'?s.price+4:0;
 const lin=s.cash-s.loan+equity;
 let served=0,shen=35,inOffice=true;
 for(let t=0;t<3;t++){
  shen+=(inOffice?8:3)+band(draw(s.seed,125+t));
  if(inOffice){
   served++;
   if(s.votes[t].winner!==0){shen-=3;inOffice=false}
  }
 }
 const active=s.votes.every(v=>v.winner===0);
 const mayor=active?'连任市长':(2026+4*served)+' 年卸任，转做顾问';
 const rows=[
  {name:'沈岚',before:35,after:shen,was:'在任市长',now:mayor,child:'开局和现在都能负担进修'+(active?'，家庭仍有人担任公职。':'，家里已退出市政厅。')},
  {name:'林川',before:4,after:lin,was:'理货员 · 租房',now:s.station+' · '+s.house,child:'开局积蓄刚够学费。现在'+(s.cash>=7?'付得起学费，还能留出应急金。':s.cash>=4?'交完学费就凑不齐应急金。':'现金不够交学费，得申请资助或借款。')+(equity?'另有住房权益可留给孩子。':'没有自有住房。')},
  {name:'周砚',before:zhou(begin,base),after:zhou(s,cargo),was:'持股 56% · 控股',now:'持股 '+s.share+'% · '+(s.share>50?'控股':'未过半'),child:zhou(s,cargo)>0?'仍能继承股权，'+(s.share>50?'全数传给一人可保有控制权。':'单靠这份股份无法独自表决。'):'公司股权估值归零。'}
 ];
 const richer=rows.slice().sort((a,b)=>b.after-a.after);
 const good=cargo>base,work=s.jobs>=1000,safe=s.fund>=0;
 const verdict=good&&work&&safe?'货运增长，就业稳住了':!good&&!work?'货运没增长，工作也少了':good&&!work?'船运更忙，岗位却更少':good?'生意做大了，市政府却欠了债':'工作保住了，货运还没起色';
 return {cargo,base,rows,richer,verdict,equity};
}

// ---- economy
'use strict';
// Integer city accounts in 万, household accounts rounded to 0.01 万.
// Population and consumption are indices. One representative household
// receives one share of a pool split over the current population index.
const cent=x=>0+Math.round(x*100)/100;
const laws=[
 {name:'投资优先',short:'低税留利',text:'企业所得税从 20% 降至 10%。利润多留在港企，资金充足时能提前扩容。市里少收一笔税，居民没有直接分红。'},
 {name:'市民分红',short:'自动化分红',text:'保留 20% 企业所得税。另从估算的自动化利润中提取 35%，当年均分给居民。工人失业也能领，港企能留下的钱变少。'},
 {name:'公共持股',short:'市民基金',text:'市政府拿出 240 万认购港企 12% 优先股。保留 20% 所得税，税后利润的 12% 先分给居民。原控股股东降至 49%，亏损年份停分，市民基金也会缩水。'}
];
function lawText(s,law=s.law){
 if(s.edition>=5&&law===2)return '市政府出资 240 万买下港企 12% 优先股，原股东降至 49%。保留 20% 企业税。到 2038 年，公股股息全部发给居民。之后留四分之一办培训、助学。亏损时停分，市财政连年欠债时可折价卖股。';
 return laws[law].text;
}
function cityStart(){
 return {pop:100,spend:100,home:54,land:100,cargo:88,world:44,region:24,local:20,service:0,
  climate:0,profit:80,tax:0,levy:0,pool:0,per:0,totalPaid:0,totalTax:0,totalPool:0,rate:20,
  publicShare:0,zhouDiv:0,founder:56,priceBase:18,rent:3,mtg:4,principal:0,market:0,transfers:0,
  reinvest:0,capex:0,budget:0,interest:0,scars:0,hardship:0,signal:0,loss:0};
}
function launch4(seed,edition=4){return {...start(edition),seed,law:-1,eco:cityStart()}}
function legislate(s,law){
 if(s.edition<4||s.track.length!==1||s.law!==-1||![0,1,2].includes(law))throw Error('law');
 return {...s,law};
}
function labor4(s,n,id,p,outside){
 const e=s.eco;
 if(outside)return p;
 // Last year's slack affects hiring. Repeated cash shortfalls make it
 // more difficult to undertake a search or commute to work.
 return p-(s.civic?Bank9.hardship(s.civic.quality)*.115+s.civic.credit*.055:0)+clip((e.spend-100)*.005+(e.cargo-88)*.0015,-.17,.045)
  -(s.cash<0?.045:0)-(s.bank<0?.07:0)-Math.min(.075,e.scars*.025);
}
const isStable4=s=>!s.lin?.claim&&!s.lin?.board&&s.flow.secure&&s.cash>=3&&s.loan===0&&s.flow.pay+(B.modern?s.eco?.linPaid||0:s.eco?.per||0)>=s.flow.cost+(s.flow.planFee||0);
const targetHit=v=>v.check.every(x=>x[1]);
const healthyCity=(s,cargo)=>cargo>88&&s.jobs>=1000&&s.fund>=0;
function jointWin(s,p){
 return !s.civic?.stage&&s.votes.every(targetHit)&&isStable4(s)&&healthyCity(s,p.cargo)&&p.rows.every(r=>r.after>=r.before);
}
function creditCost(x){return x<0?Math.round(-x*.07):0}
// Each choice first commits its direct costs. Signed contracts alter traffic
// and generate a one-off signing fee, replacing the V3 lump-sum tax/revenue.
// z = project delivery, w = business cycle, u = hiring, gap = layoff costs.
function settle4(s,n,id,z,w,u,gap,change={}){
 const res=resolveYear(s,n,id,z,u,change),d=res.d,e=s.eco;
 const law=s.law,round=Math.round,publicIssue=n===1&&law===2;
 if(publicIssue){
  d.fund=(d.fund||0)-240;d.bank=(d.bank||0)+240;d.share=-7;
 }
 let base=e.priceBase;
 if(n===2){
  base+=d.price||0;
  if(id==='market'||id==='yard')d.fund=round(d.fund*e.land/100);
 }
 if(n===3){
  d.fund=id==='rail'?-420:0;
  d.bank=(d.contract?165:-55)+10*z-(id==='private'?260:0);
 }
 if(n===8&&id==='save')d.bank=change.bank||0;
 if(n===10){
  d.fund=0;d.bank=(change.bank||0)+(d.renew?310:50)+20*z-(id==='hire'?160:id==='rentgear'?260:0);
 }
 if(n===11)d.bank-=30*z;
 if(s.civic&&n===8&&id==='loan'){
   const v=District9.terms(s),cut=v.ration;
   d.bank-=cut;d.debt+=Math.round(75*s.civic.credit)+(v.tight?23:0)-cut;
 }
 if(s.civic&&n===9&&d.share<0&&(!s.v111||d.share<(change.share||0))&&s.civic.level===2){d.share-=3;d.bank-=70}
 if(n>0&&n<=3&&s.auto===0)d.cash=(id==='grant'?4+Math.sign(z):0)-gap;
 if(n<8)for(const [k,v] of Object.entries(change))d[k]=(d[k]||0)+v;
 const cap=s.cap+(d.cap||0),jobs=s.jobs+(d.jobs||0);
 const route=n>=3?(d.contract??s.contract):null;
 const renewal=n>=10?(d.renew??s.renew):null;
 const climate=cent(clip(.76*e.climate+w*4,-18,18));
 const k=s.civic,t=k?.credit||0,bad=k?Bank9.hardship(k.quality):0;
 const strain=k?bad:clip((-s.fund)/500,0,1),layoff=clip((1000-jobs)/200,0,1);
 // Local payroll, housing costs, services and last year's dividend feed
 // demand. Emigration reacts to both employment and real purchasing power.
 const wage=clip(jobs/10-e.pop,-24,14);
 const purchasing=100+.72*wage-.98*(e.rent-3)*3+e.per*8+(B.v25?B.effect25:0)+(s.union?1:0)+(s.training?1:0)-strain*7+climate*.35-(k?.pain||0)-t*3;
 let spend=cent(clip(.55*e.spend+.45*purchasing*e.pop/100,55,132));
 const move=clip(.052*wage+.038*(spend-100)-strain*1.12-.18*(e.rent-3)+w*.22,-3.3,1.35);
 let pop=cent(clip(e.pop+move,65,112));
 if(B.v26){pop=cent(B.urban26.pop/100);spend=cent(clip(.35*spend+.65*100*B.urban26.cons,52,155))}
 const land=cent(clip(.57*e.land+.43*(100+1.55*(pop-100)+.60*(spend-100)+.35*wage-8*bad-9*t-1.6*(k?.listed||0)),48,142));
 const home=cent(clip(3*base*(.55+.45*land/100)*(1-Math.min(.28,.019*(k?.listed||0)+.10*t)),23,96));
 const quote=round(home/3),rent=clip(round(home/18),1,6),mtg=clip(round(home/15),2,7);
 // The reservation quote at the end of 2033 is locked for the purchase.
 d.price=n<=6?quote-s.price:0;
 // Transshipment responds to external orders, never directly to local headcount.
 const world=Math.max(8,round(44+(s.exportDelta||0)+climate*1.35+(route===null?0:route?13:-13)+(renewal===null?0:renewal?32:-11)));
 const region=Math.max(5,round(24+.45*climate+.22*(spend-100)+(route===true?5:0)+(renewal===true?6:0)));
 const local=Math.max(4,round(20+.48*(spend-100)+.23*(pop-100)));
 const demand=world+region+local,cargo=Math.min(cap,demand,Math.max(0,cap-round(bad*11)));
 const service=round(.55*e.service+.45*clip(2.4*(spend-100)+.92*(cargo-88)-strain*46-26*t,-125,72));
 d.jobs=(d.jobs||0)+service-e.service;
 const auto=s.auto<0?d.auto:s.auto,outsourced=id==='out'||s.track[9]==='out';
 const advantage=[32,15,0][auto]+(outsourced?21:0)+(s.newProfit||0);
 const funding=creditCost(s.bank)+round(Math.max(0,-s.bank)*.05*t+bad*8)-(s.savedInterest||0)+(s.contractCost||0),idle=Math.max(0,cap-cargo-20);
 const profit=0+round(69+3.45*(cargo-88)+advantage-.78*(cap-100)-.62*idle
  -.16*(jobs-e.service-1000)-funding-(s.union&&!outsourced?13:0)+2*z);
 const taxable=Math.max(0,profit),rate=law===0?10:20,tax=round(taxable*rate/100);
 // Only a fraction of operating profit is attributed to automation.
 const automation=clip([.88,.55,.16][auto]+(outsourced?.12:0)+(s.aiStock||0)*.46,0,1);
 const oldLevy=law===1?round(taxable*automation*.35):0;
 const metro=B.v26?B.update26(2027+n,{cargo,jobs,credit:t,auto,out:outsourced,profit,tax,law,ai:0,fund:s.fund,home,training:s.training||s.apprentice,climate,quality:k?.quality??92}):null;
 if(metro)pop=metro.pop/100;
 const levy=B.v25?B.open25(2027+n,auto,outsourced,0,profit,tax,law,oldLevy):oldLevy;
 // Secondary sales transfer preferred dividends to the new owners. They
 // do not change operating profit or the number of common shares.
 const issued=s.refounded?0:law===2?12+B.extraStake:0;
 const publicShare=(k&&n>1||s.edition>=5&&n>=12)?e.publicShare:issued;
 const preferred=round(Math.max(0,profit-tax)*issued/100);
 const publicPay=issued?round(preferred*publicShare/issued):0;
 const earmark=s.edition>=5&&n>=12?cent(publicPay/4):0;
 const pool=(B.v25?B.bill25.release:levy)+publicPay-earmark;
 let per=cent(pool/pop);
 if(B.modern&&(n||B.v25)){
  const pay=B.release(n+2027,B.v25?B.bill25.release:levy,publicPay,publicShare,s.fund,s.bank,s.jobs,s.ward,0,s.share);
  per=pay.per; d.fund=(d.fund||0)+pay.fiscal; d.bank=(d.bank||0)-pay.special+pay.inject;
  if(pay.inject){d.share=(d.share||0)-2;B.extraStake=3}
  B.extraZ+=pay.owner;
 }
 const remaining=profit-tax-levy-preferred;
 const privatePay=round(Math.max(0,remaining)*.22);
 const founder=s.share+(d.share||0);
 if(B.live13){
  const empStart=B.employees;
  if(n===11&&id==='workers')B.employees+=B.v16?4-(change.share||0):Math.max(0,-(d.share||0));
  if(n===9&&id==='local'&&change.share<0)B.employees+=-change.share;
  if(B.v16)staff16.record(B,2027+n,n===9?'coop':'award',empStart,B.employees);
  if(n>=8)B.payWorkers(privatePay/(100-issued),false);
  if(n>=2)d.fund=(d.fund||0)+B.reserveYear(2027+n);
 }
 const familyPay=cent(privatePay*founder/(100-issued));
 const ready=s.bank+(d.bank||0)+remaining-privatePay;
 const capex=ready>180+100*t?round(Math.min(Math.max(0,remaining)*.26,Math.max(0,demand-cap+10)*4)*(1-t*(ready>700?.18:.65))):0;
 const reinvest=Math.floor((capex+e.reinvest)/32);
 // Additional capacity comes online AFTER this year's ship inspection.
 d.cap=(d.cap||0)+reinvest;
 const op=remaining-privatePay-capex;
 d.bank=(d.bank||0)+op;
 const interest=creditCost(s.fund);
 const dues=round(.32*cargo);
 const budget=metro?metro.margin:round(tax+dues-14+.85*(spend-100)+.35*(land-100)+.48*(pop-100)-interest-(B.v25?0:12*layoff));
 d.fund=(d.fund||0)+budget;
 const locked=n===7?e.home:e.market;
 const transfers=n>=8&&s.cash<0?cent(Math.min(1,-s.cash*.06)):0;
 d.cash=cent((d.cash||0)+(B.modern?B.rec[1]:per)-transfers);
 if(d.flow)d.flow={...d.flow,net:d.cash,dividend:per,interest:transfers};
 const scars=clip(e.scars+(s.cash+d.cash<0?1:-1),0,4);
 d.eco={pop,spend,home,land,cargo,world,region,local,service,climate,profit,tax,levy,pool,per,publicShare:publicShare+(B.modern&&n===10&&B.extraStake?3:0),rate,
  linPaid:B.modern?B.rec[1]:per,totalTax:e.totalTax+tax,totalPaid:cent(e.totalPaid+per),totalPool:e.totalPool+pool,
  zhouDiv:cent(e.zhouDiv+familyPay),founder,priceBase:base,rent,mtg,principal:n===7?s.price:e.principal,market:locked,
  transfers,reinvest:capex+e.reinvest-32*reinvest,capex,budget,interest,scars,
  hardship:e.hardship+Number(s.fund+d.fund<0),signal:Math.round((spend-100)*2+(pop-100)*3),loss:e.loss+Number(profit<0),
  fixedRent:n===7?e.rent:e.fixedRent,fixedMortgage:n===7?(B.loan?B.quote(e.home-s.price):e.mtg):e.fixedMortgage,
  dues,preferred,...(s.edition>=5?{publicPay,earmark}:{}),privatePay,op,commissioned:reinvest,inspection:cap,deficit:gap};
 if(n>=8)res.bill=res.bill.split('林家本年净变化')[0]+(per?'市民分红 '+per+' 万。':'')+(transfers?'透支利息 '+transfers+' 万。':'')+'本年净变化 '+plus(d.cash)+' 万。';
 if(n>=4&&n<8&&per)res.bill+=(res.bill?' ':'')+'另收市民分红 '+per+' 万。';
 if(n===8&&id==='save')res.after='董事会决定自筹，港企独自承担经营盈亏。';
 return res;
}
function annual4(s,n,id,change){
 return settle4(s,n,id,band(draw(s.seed,n)),band(draw(s.seed,700+n)),draw(s.seed,30+n),1-Math.sign(band(draw(s.seed,60+n))),change);
}
function valuation4(s){
 const e=s.eco;
 // Operating assets have a liquidation floor. A loss caused by reduced
 // traffic is not offset by the replacement cost of idle gantries.
 const productive=Math.max(0,12*e.cargo+4*Math.min(s.cap,e.cargo+22)+3*(e.profit-80)-3*Math.max(0,s.cap-e.cargo-22));
 const firm=Math.max(0,s.bank-s.debt+productive);
 return {firm,zhou:Math.round(firm*s.share/100+e.zhouDiv),public:Math.round(firm*e.publicShare/100)};
}
// The down payment locks the price; each year 2035–38 retires one unit
// of principal. A bridge loan is separate from the mortgage until debited.
function linBalance7(s){
 const own=s.house==='自住房',e=s.eco;
 const principalPaid=clip(s.track.length-8,0,4);
 const mortgage=own?(s.lin?.principal??cent(e.market-e.principal-principalPaid)):0;
 const equity=own?cent(e.home-mortgage):0;
 const worth=cent(s.cash-s.loan+equity-(s.lin?.claim||0));
 return {cash:s.cash,bridge:s.loan,mortgage,equity,worth};
}
function prosperity4(h){
 const s=h.s,e=s.eco,p=prosperity({...h,s:{...s,edition:3}});
 const {zhou}=valuation4(s);if(s.civic)p.rows[2].before=Math.round(.56*(520+88*12+100*4));
 const equity=s.edition===7?linBalance7(s).equity:s.house==='自住房'?cent(e.principal+4+e.home-e.market):0;
 p.equity=equity;p.rows[1].after=cent(s.cash-s.loan+equity-(s.lin?.claim||0));p.rows[2].after=zhou;
 if(B.modern){p.rows[0].after+=B.shenPre;p.rows[2].after+=B.zPre+B.extraZ;
  for(let i=0;i<3;i++)p.rows[i].after+=B.title(i,valuation4(s).firm)}
 const exit=s.votes.findIndex(v=>v.winner!==0);
 const shock=exit<0?0:Math.min(18,Math.max(0,Math.round((100-e.spend)*.7)));
 p.rows[0].after-=Math.round(1.35*e.hardship)+shock;
 p.rows[0].child=p.rows[0].after>=7?'还能供孩子继续读书。'+(exit<0?'家人仍在市政厅任职。':'家庭已退出市政厅。'):'想供孩子继续读书，得先另筹学费。';
 p.rows[1].child=(s.cash>=7?'能付学费并留出应急金。':s.cash>=4?'付完学费就留不够应急金。':'积蓄不够交学费。')+(equity<0?'房子市价低于未还本金。':equity>0?'还有住房权益。':'没有自有住房。');
 if(s.edition===7&&p.rows[1].after<0){
  p.rows[1].child='全家资不抵债。'+(s.cash<4?'孩子若想继续念书，得另找学费。':'');
 }
 p.rows[2].child=valuation4(s).firm<=0?'企业股权估值归零，家里只剩过去分得的现金。':'能继承股权，'+(s.share>50?'全数传给一人仍可控股。':'仅凭这份股份无法单独表决。');
 p.richer=p.rows.slice().sort((a,b)=>b.after-a.after);
 p.cargo=e.cargo;p.verdict=verdict4(s,e.cargo);return p;
}
function verdict4(s,cargo){
 return cargo>88?(s.jobs<1000?'船运更忙，岗位却更少':s.fund<0?'生意做大了，市政府却欠了债':'货运增长，就业稳住了'):s.jobs<1000?'货运没增长，工作也少了':'工作保住了，货运还没起色';
}

// ---- ward
'use strict';
// BX82. Use independent indexed randomness. The voter before the poll and the worker
// in the epilogue have the same ID. Nobody observes a future decision or market.
const Ward82=(()=>{
 const sectors=['码头','货运','商铺','文职'],classes=['低收入','中下层','中间层','较富裕'];
 const campaigns=[
  {name:'按原预算竞选',desc:'社区服务照原计划办。市里不用追加预算，也不再招人。',fund:0,bank:0,jobs:0},
  {name:'招失业工人做社区服务',desc:'让暂时没活的工人先有份收入。工资全由市里出，钱不够就得借。',fund:96,bank:0,jobs:42},
  {name:'与港企合办带薪实训',desc:'工人学技术时也能领工资。市里出一部分，港口公司得从设备改造费里挪一笔钱。',fund:40,bank:86,jobs:22}
 ];
 const logistic=v=>1/(1+Math.exp(-v));
 function origin(seed,j){
  const g=j<18?0:j<48?1:j<82?2:3,s=1000000+2048*j,r=k=>draw(seed,s+k);
  const ambition=r(0),caution=r(1),local=r(2),u=r(3);
  const sector=u<[.48,.54,.24,.1][g]?0:u<[.70,.79,.51,.28][g]?1:u<[.93,.91,.77,.45][g]?2:3;
  const skill=r(4)<clip([.17,.37,.53,.74][g]+.15*(ambition-.5),.05,.95);
  const start=cent([3,5,11,30][g]+[8,14,20,50][g]*r(5));
  return {id:j+1,g,s,sector,port:sector<2,ambition,caution,local,start,cash:start,skill,initialSkill:skill,
   wage:[4.05,4.75,5.75,8.35][g]+.7*(r(6)-.5),bias:r(50)-.5,security:r(51),trusted:r(52),loyal:r(53),renting:true,
   steady:true,miss:0,late:0,loss:0,changes:0,study:0,offer:0,bridge:0,per:0,pay:0,past:0,grant:0,contact:0,
   balance:start,began:true,prev:null,who:'',pressure:0};
 }
 function start(seed){return Array.from({length:98},(_,j)=>origin(seed,j))}
 function next(h,x,n){
  const u=h.s+1200+32*n,r=k=>draw(x.seed,u+k),e=x.eco,year=n+2027;
  let cash=h.cash,skill=h.skill,study=h.study,offer=h.offer,grant=h.grant,contact=h.contact;
  const real=clip((x.jobs-1000)/1500+(e.spend-100)*.0015,-.17,.085);
  const cut=h.port&&x.auto===0&&!skill,sub=n>=9&&x.track[9]==='out'&&h.port&&!skill;
  const closure=h.port&&((n>=3&&!x.contract&&n<10)||(n>=10&&!x.renew));
  const threat=+.12*cut+.31*sub+.14*closure+(h.port&&n===0&&cut?.16:0);
  const strain=x.civic?Bank9.hardship(x.civic.quality):0;
  const base=.74-strain*(h.g<2?.13:.025)-(x.civic?.credit||0)*.05+.13*skill+.04*(h.g-1)+real+.045*(+x.contract)-threat-.10*(!h.steady);
  const access=clip(base+.11*(n>=10&&x.track[10]==='hire'&&h.port),.07,.97);
  const bonus=n===1&&x.track[1]==='grant'&&h.g<2?3:0;
  const stipend=h.contact===2&&n>=4&&n<=6,fee=x.training||stipend?0:x.apprentice?1:3;
  const course=n>0&&n<7&&!skill&&(!offer||year-offer>1)&&(fee===0||cash>=fee+2)&&r(1)<(1-.68*strain)*(.07+.13*x.training+.11*x.apprentice+.34*stipend)&&
     r(2)<logistic(2.5*(h.ambition-.5)+3*(.7-access)+.7*stipend-.4*fee);
  const pass=course&&r(3)<.60+.17*h.ambition+.1*stipend;
  if(course)offer=year;
  if(pass){skill=true;study=year}
  const jobBack=n>=4&&n<=5&&contact===1;
  const away=n>=4&&h.port&&!course&&!jobBack&&r(7)<.18*logistic(3*(.7-access)+1.2*(.5-h.local));
  const steady=course?stipend||x.apprentice:jobBack||r(0)<(away?.82:access);
  const pay=cent(course?(stipend?4.1:x.apprentice?3:.35)-fee:steady?
    (jobBack?4.25:away?4.1+.65*skill:h.wage+.8*skill)+Math.sign(band(r(4))):r(5)<.51?1:-1);
  let own=!h.renting,bridge=h.bridge;
  if(n===7){
   const need=cent(Math.max(0,e.principal+3-cash));
   const margin=(h.wage+.8*skill)*(.63+.18*skill+.07*x.contract-.08*cut)+.5-e.fixedMortgage-need/5;
   own=need<=e.principal*.76&&r(6)<logistic(1.1+1.5*(h.local-.5)+.46*(e.fixedRent-2)+.55*margin-.09*need-1.6*(h.caution-.5));
   bridge=own?need:0;cash+=own?bridge-e.principal:-2;
  }
  const bill=r(8)<.045?3:0;
  // Early years have lower time at risk. Cash is brought forward, not re-rolled at handover.
  const cost=n<8?e.rent:(own?e.fixedMortgage:e.fixedRent);
  const surplus=pay-cost+(B.modern?B.rec[h.id+2]:e.per)+bonus-bill-.06*Math.min(15,Math.max(0,-cash));
  cash=cent(cash+(n<8?.36*surplus:surplus)-(n===11&&bridge?bridge+1:0));
  const fresh=n%4===0;
  const loss=(fresh?0:h.loss)+Number(!steady),per=cent((fresh?0:h.per)+(B.modern?B.rec[h.id+2]:e.per)),turns=fresh?0:h.changes;
  return {...h,...(x.civic?{buy9:own}:{}),skill,study,offer,cash,pay,per,steady,grant:grant+bonus,contact,loss,late:cash<0?h.late+1:0,past:h.past+Number(!steady),miss:steady?0:h.miss+1,
    changes:turns+Number(h.steady!==steady),renting:!own,bridge,pressure:threat,began:fresh?h.steady:h.began,balance:fresh?h.cash:h.balance,
    who:course?(pass?'参加培训并拿到证书':'培训后没考过'):away?(steady?'跨港稳定工作':'跨港打零工'):jobBack?'社区岗':steady?'本地固定工作':pay===1?'散工':'待业'};
 }
 // Positive evidence favours 港湾党. The same signed factors drive polls, ballots and the archive.
 function opinion(h,x,t,a){
  const e=x.eco,inc=x.party?-1:1,terms=[];
  const add=(name,value)=>{if(value)terms.push([name,value])};
  const exposed=h.port&&!h.skill,owner=!h.renting;
  const poor=h.g<=1,w=h.security+.55,v=h.trusted+.55;
  add('看重工作保障',(.22+.20*poor)*w);
  add('希望港企多留钱扩建',-(.15+.12*h.g+.15*(h.sector===1))*v);
  add('一贯的党派偏好',h.bias*1.7);
  if(h.prev!==null)add('沿用上届的选择',(h.prev===0?1:-1)*.52*h.loyal);
  if(x.civic){
    if(h.f.badLast>=2027+t*4)add('这一届家里办了破产',-.8*inc);
    if(x.civic.stage)add(x.civic.stage===2?'市政府还不上债，财政预算被接管':'市政府重组债务，社区服务缩减',-inc*.55*w);
    if(x.civic.quality<77&&poor)add('夜班公交减班，通勤变贵',-.48*inc);
    if(x.civic.foreign&&t&&h.bridge===0&&!owner)add('外地总行提高房贷门槛',-.17*inc);
  }
  if(h.loss)add(x.track[9]==='out'&&h.pressure>.22?'外包后工作时有时无':x.auto===0&&exposed?'用上机器后，不是每天都有活干':'这几年工作不太稳定',-inc*Math.min(1.24,h.loss*.37*w));
  else add('过去四年工作一直很稳定',.27*w*inc);
  if(h.steady&&!h.began)add('又有了稳定工作',.46*inc);
  if(h.study>=2027+t*4)add('这一届考到了技术证',.58*inc);
  if(h.grant&&t===0)add('拿到转岗补助',.32*inc);
  if(h.contact&&t===1)add(h.contact===1?'兑现了社区岗位承诺':'拿到带薪实训名额',.46*inc);
  if(h.cash<0)add('家里已经透支',-.57*inc);
  else if(h.cash-h.balance>=4)add('攒下了应急钱',.21*inc);
  if(!owner&&e.rent>=4)add('租房开支高',-.23*inc*w);
  if(owner&&h.bridge>0)add('要偿还首付借款',-.14*inc);
  if(h.per>0)add(x.law===2?'收到公股股息':'领到市民分红',inc*Math.min(.43,h.per*.32)*(poor?1:.6));
  if(t>0&&x.union&&h.port)add('集体合同保护工人',.20*w);
  const jobs=x.jobs-1000;
  add(jobs<0?'全市岗位在减少':'全市岗位比开局多',inc*clip(jobs*.0026,-.52,.40)*w);
  if(h.port||h.g>=2)add((t<2?x.contract:x.renew)?'船东签下长约':'港口错失长约',((t<2?x.contract:x.renew)?.26:-.4)*inc*v);
  if(x.fund<150)add('市财政已吃紧',-inc*.37*v);
  if(x.bank<300&&(h.port||h.g>1))add('港企周转吃紧',-inc*.22*v);
  if(a===1){
    if(h.loss||h.cash<3||poor)add('想争取社区工作',(.26+.41*!!h.loss+.19*exposed)*w);
    add('怕保岗开支拖累市财政',-(.14+.26*(x.fund<360)+.16*(h.g>1))*v);
  }
  if(a===2){
    if(!h.skill)add('盼着带薪学技术',(.22+.66*h.ambition+.18*exposed)*w);
    else if(h.port)add('希望本地留下技术岗',.20);
    add('担心挤掉港企改造款',-(.115+.24*(h.g>1)+.16*(x.bank<450))*v);
  }
  const score=terms.reduce((s,u)=>s+u[1],0);
  let plus=null,minus=null;
  for(const z of terms)if(z[1]>0&&(!plus||z[1]>plus[1]))plus=z;else if(z[1]<0&&(!minus||z[1]<minus[1]))minus=z;
  return {prob:clip(logistic(score),.04,.96),plus:plus?.[0],minus:minus?.[0],terms};
 }
 function electors(x,t,a,actual){
  const groups=classes.map((name,i)=>({name,n:0,total:0,g:0,switches:0,why:{}}));
  const call=x.v11?unionCall11(x,t):null;
  let sum=0;
  const ballots=x.ward.map((h,j)=>{
   const f=opinion(h,x,t,a),r=groups[h.g];
   const ordinary=f.prob,member=call&&h.port&&h.g<3;
   if(member){
    call.members++;
    const strength=call.rate*(.6+.4*h.security);
    f.prob=ordinary*(1-strength)+(call.party?0:strength);
    f.terms.push(['响应工会的团结投票',(call.party?-1:1)*strength*2]);
   }
   r.n++;r.total+=f.prob;sum+=f.prob;
   for(const [key,value] of f.terms)if(!['一贯的党派偏好','看重工作保障','希望港企多留钱扩建','沿用上届的选择'].includes(key))r.why[key]=(r.why[key]||0)+value;
   if(!actual)return null;
   const u=draw(x.seed,h.s+1700+t),choice=+(u>=f.prob);
   const switched=member&&choice!==+(u>=ordinary);
   if(member){call.changed+=+switched;call.backers+=+(choice===call.party)}
   r.g+=+(choice===0);r.switches+=+(h.prev!==null&&choice!==h.prev);
   const p=switched?'响应工会的团结投票':choice===0?f.plus:f.minus;
   return {id:j+1,choice,why:p||'临场改变了主意',close:choice!==+(f.prob<.5),prev:h.prev};
  });
  // Three playable characters have a single vote each. The incumbent mayor always supports her party.
  const lin=clip(.61+.18*(!x.flow?.secure)+.06*x.union-.09*(x.cash>10),.35,.9);
  const zhou=clip(.23+.10*x.union-.1*(x.bank<530)-.08*(a===2),.04,.54);
  const probs=[1,lin,zhou],other=probs.map((p,j)=>j===t?null:+(draw(x.seed,50099+t*3+j)>=p));
  return {...(call?{call}:{}),groups,ballots,other,expect:(sum+probs.reduce((k,p,i)=>k+(i===t&&i>0?.5:p),0))/101};
 }
 function election(x,t,pick){
  if(t?pick>1:pick>2)throw Error('choice');
  const a=t?0:pick,choice=t?pick:0,k=campaigns[a];
  const b=electors(x,t,a,true);b.other[t]=choice;
  const total=b.groups.reduce((n,r)=>n+r.g,0)+b.other.filter(i=>i===0).length;
  const winner=+(total<51),ticket=election3(x,t).tickets[winner],d={...ticket.d},pass=t===0&&winner===0;
  if(x.civic?.stage&&t){
    const ratio=x.civic.stage===2?.35:.68;
    for(const key of ['fund','jobs','cash','bank','loan','cap'])if(d[key])d[key]=Math.round(d[key]*ratio);
  }
  if(pass){d.fund-=k.fund;d.bank=(d.bank||0)-k.bank;d.jobs+=k.jobs}
  let v=withDelta(x,d);v.party=winner;
  const ranks=pass&&a?x.ward.filter(h=>a===1?h.loss>0||h.cash<3:!h.skill).sort((l,r)=>rank(r)-rank(l)).slice(0,a===1?20:22).map(h=>h.id):[];
  function rank(h){return (a===1?h.loss*2-h.cash*.085:h.ambition+Number(h.port)*.4)+draw(x.seed,h.s+1740)}
  v.ward=x.ward.map((h,j)=>{
   const contact=pass&&ranks.includes(h.id)?a:h.contact;
   const aid=winner===0&&h.g<2&&(!h.steady||h.cash<5)?Math.max(0,d.cash-d.loan):0;
   return {...h,contact,cash:cent(h.cash+aid),prev:b.ballots[j].choice};
  });
  if(pass&&a===2)v.apprentice=true;
  if(b.call){
    const baseline=total+(b.call.party?1:-1)*b.call.changed;
    b.call.tipped=winner!==+(baseline<51);
   }
  const vote={...(b.call?{union11:b.call}:{}),...(x.civic?{limited:!!(t&&x.civic.stage)}:{}),group:b.groups.map(g=>g.g),choice,a:total,winner,inc:x.party,check:judge(v,t),pivot:t!==0&&total-+(choice===0)===50,before:standing(x),campaign:t?null:a,
    rolls:b.ballots,roles:b.other,selected:ranks,groups:b.groups.map(({n,g,switches})=>({n,g,switches})),paid:pass?{fund:k.fund,bank:k.bank,jobs:k.jobs}:null};
  const detail=(t?'你投给了'+parties[choice]+'。':'沈岚提出「'+k.name+'」。')+ticket.title+'胜选。'+(x.civic?.stage&&t?'预算受限，只拨出 '+(-d.fund)+' 万。':ticket.desc)+(pass&&a?'追加市款 '+k.fund+' 万、港企出资 '+k.bank+' 万，增设 '+k.jobs+' 个岗位。':'');
  return {s:{...v,votes:[...x.votes,vote]},entry:{title:ticket.title+'胜选',chapter:'年末选举',detail:detail+(b.call?unionResult11(vote):''),d,v:vote}};
 }
 function pack(h){
  const x=h.s,base=prosperity4(h),before=base.rows.map(r=>r.before),s0=base.rows[0].after;
  const a=h.log.filter(r=>!r.v),s40=a[10].s,e=x.eco;
  const r={code:h.code,tail:x.seed,law:x.law,win:+jointWin(x,base),winBroad:+jointWin({...x,votes:x.votes.map((v,t)=>t===2?{...v,check:v.check.slice(1)}:v)},base),active:+x.votes.every(v=>v.winner===0),s0,before,
   owned:+(x.house==='自住房'),mort:linBalance7(x).mortgage,old40:linBalance7(s40).worth,open:base.rows[1].after,
   secure:+x.flow.secure,pay:x.flow.pay,cost:x.flow.cost,prev40:s40.cash};
  for(let k of 'jobs cap fund cash bank share auto training apprentice union skill contract coop exclusive station renew track promises workerPlan creditPlan'.split(' '))r[k]=x[k]??false;
  for(let k of 'home pop spend land cargo service climate profit per publicShare zhouDiv priceBase rent reinvest fixedRent fixedMortgage scars'.split(' '))r[k]=e[k];
  if(B.modern)r.zhouDiv+=B.zPre+B.extraZ;if(B.modern)r.s0-=B.title(0,valuation4(x).firm);r.q37=e.market;r.down37=e.principal;r.stage=a.slice(8,12).map(({s})=>[s.jobs,s.eco.per,+!!s.renew,s.eco.spend]);
  if(x.v111){r.v111=true;r.plan111=x.plan111}
  if(x.ward)r.citizens=x.ward;
  if(x.civic){
    r.bank9=x.civic;r.lin9=x.lin;
    r.town9=h.log.filter(q=>q.s.civic.year===q.year).map(q=>q.s.civic);
  }
  return r;
 }
 return {start,next,election,electors,pack,classes,sectors,campaigns};
})();

// ---- history
'use strict';
function pilot(actions,edition,seed,live,decide){
 if(![1,2,3,4,5,6,7].includes(edition)||!Array.isArray(actions)||actions.length>((live===9||live===91||live===11||live===111)?24:edition>=6?23:edition>=4?21:20))throw Error('invalid history');
 let s=start(edition),term=0,mode='year',log=[];
 if(edition>=3){if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('seed');s.seed=seed;if(edition>=4)s=launch4(seed,edition)}
 if(edition===7&&live)s.ward=Ward82.start(seed);
 if((live===9||live===91||live===11||live===111)&&edition===7)s=District9.start(s);
 // BX9 and older saves preserve the historical absent apprenticeship flag.
 // Set the missing policy to false before any new 9.1 household makes an enrolment decision.
 if((live===91||live===11||live===111)&&edition===7)s.apprentice=false;
 if((live===11||live===111)&&edition===7)s.v11=true;
 if(live===111&&edition===7)s.v111=true;
 for(const unused of actions){
  if(B.live13)B.log13=log;
  if(mode==='year'&&B.open13)s=B.open13(s,s.track.length,term);
  if(B.v16&&mode==='mandate'&&term===2)s=B.staffBallot(s);
  const a=decide(mode,s,term);
  if(!Number.isInteger(a)||a<0||a>3)throw Error('invalid action');
  let n=s.track.length,year=2027+n;
  if(mode==='hearing'){s=District9.hearing(s,a); mode='vote'}else if(mode==='mandate'){
   if(edition<6||![8,12].includes(n)||!s.v111&&n===8&&s.house!=='自住房'&&a>=2)throw Error('choice');
   if(n===8&&s.v111)s={...s,plan111:contract111(s,a)};
   s={...s,[n===8?'workerPlan':'creditPlan']:a};mode='vote';
  }else if(mode==='law'){s=legislate(s,a);mode='year'}else if(mode==='year'){
   const page=edition===7?stories7(s,n):optionsFor(s,n),o=page.choices[a];if(!o||o.block)throw Error('choice');
   if(edition===7){
    if(B.v16&&n===6)B.shopOnly=!!o.shop16;
    const res=annual4(s,n,o.id,o.cost);
    res.d.promises=o.tag?[...(s.promises||[]),o.tag]:(s.promises||[]);
    Object.assign(o,res);
   }
   const prev=s;s=apply(s,o);if(s.civic)s=District9.year(prev,s,n,o.d);else if(s.ward)s.ward=s.ward.map(h=>Ward82.next(h,s,n));log.push({year,title:o.title,chapter:page.title,detail:o.after,d:o.d,s,bill:o.bill});
   if(s.civic&&n===3)mode='hearing';else if(edition>=6&&(n===7||n===11))mode='mandate';else if(s.track.length%4===0)mode='vote';else if(edition>=4&&n===0)mode='law';
  }else if(mode==='vote'&&s.ward){
   const z=(s.civic?District9:Ward82).election(s,term,a);s=z.s;
   if(term===2)s={...s,votes:s.votes.map((vote,i)=>i===1?{...vote,check:judge(s,1)}:vote)};
   log.push({year:year-1,...z.entry,s});mode='result';
  }else if(mode==='vote'&&(a===0||a===1)){
   const b=ballot(s,term);s=elect(s,term,a);
   if(edition===7&&term===2)s={...s,votes:s.votes.map((vote,i)=>i===1?{...vote,check:judge(s,1)}:vote)};
   const v=s.votes[term],p=b.tickets[v.winner];
   log.push({year:year-1,title:p.title+'胜选',chapter:'年末选举',detail:'你投给了'+parties[a]+'。'+p.title+'兑现承诺。'+p.desc,d:p.d,s,v});
   mode='result';
  }else if(mode==='result'&&a===2){
   if(term===2)mode='end';else{term++;mode='handoff'}
  }else if(mode==='handoff'&&a===3) mode='year';
  else throw Error('step');
 }
 return {s,term,mode,log};
}

// ---- stories7
'use strict';
// A chapter has a decision about a recurring obligation. The scene, costs,
// available commitments and consequences are all drawn before the decision.
const copy14=require('./copy14.cjs');
function stories7(x,n){
 const has=k=>x.promises?.includes(k);
 const act=(id,title,desc,cost={},tag='')=>({id,title,desc,cost,tag});
 const scene=(pic,title,body,...choices)=>({pic,title,body,choices:choices.filter(Boolean)});
 const school=x.training?'凭市里的免费名额脱产一年。':'自费脱产，得先动用积蓄。';
 const craft=x.skill,seat=x.apprentice;
 const own=x.cash>=x.price,loan=x.cash<x.price+3;
 const union=x.employed;
 const shop=x.coop,lab=shop&&craft,gov=x.law===2;
 const buy=(title,opt,extra={})=>own&&act('buy',title,opt,extra);
 const bridge=(title,opt,extra={})=>loan&&act('advance',title,opt,extra);
 const club=(title,opt,extra={})=>shop&&act('local',title,opt,extra);
 const pact=(title,opt,extra={})=>union&&act('union',title,opt,extra);
 const promise=x.union?'得按集体合同付补偿。':'老班组要散了。';
 const res=()=>act('reserve','留下现金','先还清到期款，暂缓分配。');
 const emp=()=>act('workers','让员工入股','让出部分股份和一个席位，换来工人支持。');
 const buyback=()=>act('buyback','回购家族股份','动用公司现金，巩固表决权。');
 const now=()=>act('hold','按现有运力参加验收','不再花钱赶工。能不能签约，就看现在的运力了。');
 const invest=()=>lab&&act('local','拿原型机做联合试验','港企出资，合作社保留技术和换股机会。',{bank:-115,cap:3,cash:2},'patent');
 const crew=()=>act('hire','增设夜班','多招人上夜班。装卸能力提升得慢些，公司每月也要多付工资。');
 const order=()=>act('rentgear','紧急租浮吊','租金贵，胜在能马上开工。码头不用再招人。');
 let pool;
 switch(n){
 case 0:pool=[
 scene(0,'最后一班夜工','第一台无人吊机进港了。工会送来一张夜班名单，船东却催你交扩建计划。',
 act('robot','让无人吊机接班','装船快得多，整组夜班工人要交回工牌。'),
 act('mixed','保留一部分人工操作','能保住一部分人的工作，市里得多出一笔钱。'),
 act('slow','让旧吊机再用一年','今年先不裁员，明年扩建就更赶了。')),
 scene(1,'吊臂停在半空','钢索锈断了，工人不肯再爬上吊机。海上还有一排船等着卸货。',
 act('slow','停机换钢索','老工人都能留下。船期一耽误，公司就得赔钱。',{bank:-95,jobs:22},'safety'),
 act('robot','拆掉老吊塔','换上无人设备，能赶上船期。上夜班的人就都得走了。',{cap:3,bank:-60}),
 act('mixed','给工人装遥控台','市里承担改装费，部分人留下学新设备。',{fund:-42,jobs:20},'remote')),
 scene(4,'一纸最后通牒','邻港答应能更早卸完货。船东只等到傍晚，北汐拿什么留住这支远洋船队？',
 act('mixed','保留人工复核','给新设备配人手，市里补贴延时费。',{cap:2,fund:-35},'inspect'),
 act('robot','开放无人泊位','港企抢装设备，撤掉夜班，争取更多大船。',{bank:-92,cap:5}),
 act('slow','先接沿岸小单','不辞退熟手，暂时让出部分远洋生意。',{bank:-48,jobs:18})),
 scene(1,'师傅们堵住了闸口','港口公司打算让所有泊位都用上无人设备。工人连夜守在闸口，开工仪式还有半小时。',
 act('slow','签下暂缓裁员令','修旧设备，港企负担闲置成本。',{bank:-65,jobs:30},'jobs'),
 act('mixed','只改造东区','部分工人转去调度室，市里承担培训。',{fund:-60,jobs:28},'remote')),
 scene(0,'凌晨来的样机','一家公司愿意替北汐试装无人系统，条件是让它独家维护。老电工想把图纸留下。',
 act('robot','把整套系统交给厂家','节省设备款，失去一批岗位和自主维修权。',{bank:110,jobs:-20},'vendor'),
 act('mixed','买下图纸，留人检修','多花公款，给本地技师留下活路。',{fund:-55,jobs:24},'open'),
 act('slow','让老电工先试制','改造进度慢，本地作坊能接到订单。',{bank:-52,cap:3,jobs:26},'open'))
 ];break;
 case 1:pool=[
 scene(7,'技校最后一间实训室','老校长刚给机床除了锈。“只要有人付电费，今晚就能开课。”',
 act('school','给技校拨款','工人免学费，市里负担开支。'),
 act('crew','请港口公司招学徒','企业出钱，工人边干边学。'),
 act('grant','直接给失业家庭发钱','先救急，报班还得自费。')),
 scene(2,'一份退回的救济申请','失业登记处排起了长队。有人在申请表背面写了一句，“等我学成，家里恐怕早就断粮了。”',
 act('grant','发放过渡津贴','眼下有钱买菜了，工作还得自己找。',{cash:2,fund:-48}),
 act('school','办夜校，补贴伙食','免费培训，市里再负担一笔餐费。',{fund:-70,cash:1},'meals')),
 scene(1,'老师傅的名单','厂长拿着两份名单。一份是待转岗的熟手，一份是刚毕业的年轻人。培训预算只能顾上一头。',
 act('crew','让老工人带薪学技术','公司付培训费，老员工优先参加。',{bank:-40,jobs:24}),
 act('school','向全城开放技校','市里付学费，工人上课期间少挣工钱。',{fund:35,jobs:-14}),
 act('grant','给离岗者一笔安置费','钱由市里出，先帮工人熬过这几个月。',{cash:1,fund:-25})),
 scene(7,'谁能打开控制柜','检修员发现新系统上了锁。码头想买原厂服务，技校却要一套能让学生拆开的设备。',
 act('school','购买教学设备','开放免费实训，给本地维修铺留下技术。',{fund:-46,cap:3},'open'),
 act('crew','签原厂学徒合同','公司出钱让工人跟着厂家学，维修的活仍归厂家。',{bank:56},'vendor')),
 scene(2,'工伤基金的结余','今年工伤赔款比预计少。议员们想用余钱帮工人转行，工会要求留出一部分给家属。',
 act('grant','照顾病休家庭','家里多一笔钱，企业不必扩招。',{fund:55,cash:1}),
 act('crew','补助企业带徒','用基金补贴企业，让他们多收些学徒。',{fund:-70,bank:80,jobs:18}),
 act('school','开免费维修班','市里补贴学费，停工期间靠自己。',{fund:60}))
 ];break;
 case 2:pool=[
 scene(3,'河岸最后一块地','旧仓库的租约到期了。窗外有人举着买房申请，货车却一直堵到市政厅门口。',
 act('housing','建合作住房','首付和房租都能降下来，市里得省着花了。'),
 act('market','卖地让开发商建房','市里能收一笔卖地款，普通家庭买房更难了。'),
 act('yard','把仓库租给货运站','收租金、疏通货车，住房供应不变。')),
 scene(3,'拆了老街，租户住哪儿？','新公寓的认购队排过了街角。租户想知道，老街拆了以后，他们还能住在哪儿。',
 act('market','让开发商整片买下','土地收入丰厚，租户得为涨价买单。',{fund:60},'luxury'),
 act('housing','让租户合资翻修','市里贴钱，住户能以更低门槛买房。',{fund:48,bank:-35},'renovate')),
 scene(4,'集装箱挤进了街道','船还没来，货箱先占了人行道。西岸有一片闲置地，附近居民也在等安置。',
 act('yard','铺设货运专用道','多装货，工程吃掉一部分租金。',{cap:4,fund:-54},'road'),
 act('housing','把地留给安置房','压低房价，港企得另租堆场。',{bank:-86,fund:40}),
 act('market','拍卖临海地块','市里收到卖地款，堵车还是没解决，房价也会涨。',{bank:-50})),
 scene(3,'工人宿舍要拍卖了','老船厂倒闭，工人宿舍要拍卖了。有人提议整栋买下，改成合作公寓。',
 act('housing','市里接下宿舍','老住户不用搬走，市里得出钱修房。',{fund:92,jobs:-10},'renovate'),
 act('yard','改建冷链中转站','货车有了去处，宿舍只能另找。',{cap:2,bank:-45})),
 scene(2,'预算表上空了一格','议会要你填上明年的资金缺口。两名竞标者对同一段岸线开出了不同的价钱。',
 act('market','一次性出售地权','卖地能补上预算缺口，本地的房价也会涨。',{fund:38},'luxury'),
 act('yard','租给港企做周转场','保留土地，租金来得慢，运力增加。',{fund:-28,cap:2},'road'))
 ];break;
 case 3:pool=[
 scene(4,'船东只看今天','航线经理已经下船。赶在他签字前，还有一次调度工程队的机会。',
 act('rail','由市里修货运专线','扩容最多，连任后可能付不起承诺。'),
 act('private','港企自费扩建堆场','市里省钱，工程却可能赶不上验收。'),
 act('wait','按现状验收','不花赶工费，接受船东的决定。')),
 scene(4,'退潮以前','引航员说，浅滩正在吞掉航道。船东肯等一个潮汐，只给一次机会。',
 act('private','港企租疏浚船','临时加深航道，费用由公司承担。',{bank:-36}),
 act('rail','市里打通深水航道','争取大船，动用储备金。',{fund:-40,jobs:16}),
 act('wait','照旧引航','节省现金，维持原有运力。')),
 scene(1,'工会的最后条件','装卸班愿意连轴转，条件是市里给临时工补上保险。船东明天就来验收。',
 act('rail','市里买保险，再加开专线','全力扩容，财政承受双重压力。',{fund:-50,jobs:35},'cover'),
 act('private','港企另请装卸队','公司出钱争取扩容，本地少些活。',{jobs:-26,bank:30}),
 act('wait','拒绝临时加班','维持现有运力，省下加班费。')),
 scene(0,'选前的封账日','财政局长把拨款单推了回来。“今天再批这笔钱，下届政府恐怕就得借钱过日子了。”',
 act('private','让港企接下扩建','企业掏钱，给财政留余地。',{bank:-40}),
 act('wait','守住最后的预算','不再扩容，按现有条件谈航线。'),
 act('rail','押上财政储备','赶修货运专线，工程费由市里承担。',{fund:25,bank:-55})),
 scene(4,'两条航道','船东要求港企包下一条驳船线。工头说，老堆场也许能挪出地方。',
 act('private','租驳船转运','公司付船租，争取扩容。',{bank:32,jobs:12}),
 act('rail','由市府接通新线','市里出钱扩建，码头能多装卸一些货。',{fund:52,bank:-65}),
 act('wait','只用老堆场','不加运力，把钱留给下一届。'))
 ];break;
 case 4:pool=[
 scene(6,'名单上那道横线',x.employed?'招工名单上，几个熟悉的名字被划掉了。你的名字还在，旁边写着「暂留」。':'吊机自己认得箱号。你来领新工牌，师傅却递来一张招生单。',
 act('learn','去学修机器',school),act('work',seat?'报名带薪学徒':'守在招工窗口',seat?'有工钱，也能考证。':'有活就干，没活只能等。'),
 act('away','去邻港找活','每天多花一笔路费，能不能开工就不看本港了。')),
 scene(7,'会读图纸的人','技校在拆一台退役的分拣机。老师指着电路板说，下一批招的都是能修这个的人。',
 act('learn','报名实训',school,{cash:has('open')?2:0},'bench'),
 act('work',seat?'跟着师傅进厂':'接拆机的短工',seat?'带薪实训，厂里安排考证。':'趁现在还能出力，先挣一笔。',{bank:-22,cash:1})),
 scene(11,'六点钟的渡船','邻港招人安装无人轨道，包一顿饭。渡船天没亮就开，回来时家里早熄了灯。',
 act('away','跟船走','有出勤补贴，项目结束又得找活。',{cash:2},'ferry'),
 act('learn','回头去技校',school),
 act('work',seat?'接下学徒工牌':'留在本港','少花路费，收入要看港里还有多少班。')),
 scene(8,'旧工牌能换什么','食堂有人收旧工牌，说是要组一支转运队。原来的班长却劝大家留下，等下一艘船。',
 act('work',seat?'用工牌换实习位':'在原班组等消息',seat?'工资低些，能拿证。':'有活先叫熟手，也可能白等。',{cash:1}),
 act('away','去外地跑转运','先垫路费，在邻港攒人脉。',{cash:-1},'ferry')),
 scene(9,'师傅要退休了','老师傅想把自己的工具箱留给徒弟。学会修新吊机的人，也许有一天能自己开门做生意。',
 act('learn','背上工具箱',school,{cash:1},'bench'),
 act('work',seat?'拿学徒工资':'先替他看库房','先靠码头的活挣钱，暂时不买工具。'),
 act('away','去邻港拆旧机器','赶工有补贴，下一季没有保证。',{cash:1},'ferry'))
 ];break;
 case 5:pool=[
 scene(8,'饭桌上那支笔','工友把合同推到你面前，想让你去问问厂长。要是哪天机器把我们的活全干了，公司给不给补偿？',
 pact('领头签集体合同','少拿点工资，保住夜班。将来公司把活包出去，工人能拿补偿。'),
 act('lead',craft?'凭证竞聘维修组长':'争取留下当班长','只争自己的岗位，夜班会撤。'),
 act('route','带一队人跑外运','吃外港的订单，本港少了熟手。')),
 scene(6,'最后一盏夜灯','码头要取消夜班。工头说还能留一个人修设备，出了故障得随叫随到。',
 act('lead','签下个人责任书','争取一份工头工资，没被选上只能接散工。',{cash:1,bank:-35}),
 pact('换成轮流值守','大伙少挣一点，外包时能拿到赔偿。',{jobs:20,bank:-36}),
 act('route','去邻港接夜单','能拿夜班补贴，本港的活就得放下。',{cash:1},'ferry')),
 scene(11,'船票背后的电话','邻港的领班请你凑齐一车人。电话旁有人写着，能干多久，得看下一批机器什么时候到。',
 act('route','带队包下通勤车','能拿带队费，老班组就此解散。',{cash:has('ferry')?3:1,cap:-2},'ferry'),
 act('lead','在本港应聘领班','留在家边，和熟人争一个位置。')),
 scene(7,'考官也是工友','电脑筛掉了一批老工人的简历。有人提议大家轮流干，给落选的人也留份收入。谁去跟公司谈？',
 pact('争取大家轮流干','放弃领班津贴，替工友争取一份集体合同。',{jobs:15}),
 act('lead',craft?'亮出技师证':'试试现场考核','争到位置就有津贴，夜班不再保留。',{cash:craft?2:0,bank:-45}),
 act('route','退出考试去带车队','用人情换外运单，活不稳定。',{cash:1})),
 scene(8,'工资条少了一栏','食堂墙上贴着一张旧工资条。现在机器能自己清点货箱，夜班津贴也快没了。',
 act('lead','申请调去白班','竞争少数管理岗，接受取消夜班。',{jobs:12,bank:-30}),
 act('route','接走外运的小单','能拿一笔安置费。以后得自己找货主。',{cash:2,bank:-52}),
 pact('用津贴换一纸合同','少拿津贴，让大家都有活干。以后外包，公司还得付补偿。',{bank:34,cash:-1},'cover'))
 ];break;
 case 6:pool=[
 scene(9,'卷帘门上的招租单','门脸正对着码头。工友说，凑钱开一家维修合作社，以后就能自己去投标。',
 act('repair','凑钱把店盘下来','动用积蓄，以后有订单才能分成。'),
 act('bonus','签独家合同','现在能领一笔签约金，明年就不能再谈加薪了。'),
 act('overtime','多接几天活','不用先掏钱，但得看工头愿不愿意叫你。')),
 scene(7,'一台能自己停下的吊机','你找到一处能改进的制动装置。技校愿意借出工位，条件是样机在本地试装。',
 act('repair','合伙做原型机','用存款入股合作社。样机做出来，还得看港口公司买不买。',{cash:has('bench')?1:-1,cap:2},'maker'),
 act('bonus','把设计交给厂里','拿一笔签约金，厂里留下设计。',{cash:2,bank:-65},'sold')),
 scene(6,'加班簿的最后一页','下个月起，由 AI 决定谁能加班。组长把最后几份临时活留给了熟人。',
 act('overtime','接下赶工单','现在能拿赶工费，明年的工作还没着落。',{cash:2,bank:-45}),
 act('repair','跟工友开维修铺','得先交设备押金。吊机不用人开了，总还得有人修。',{cash:-1,jobs:12},'maker'),
 act('bonus','签长期派遣合同','提前领钱，放弃明年议价。')),
 scene(9,'老电工的图纸','一摞旧图纸摊在地上。师傅说，只要有人付房租和材料费，就把这门手艺留下。',
 act('repair','跟师傅合办维修铺','省下买工具的钱，押注本地订单。',{cash:2},'maker'),
 act('overtime','帮他清完这批库存','拿一次清仓费，铺子交给别人。',{cash:1})),
 scene(10,'明年的房租','家里刚收到续租通知。工友也打来电话，维修铺还差一个合伙人，今晚得交钱。',
 act('bonus','预支一笔签约金','先留好房钱，明年不能再谈工资。',{cash:1,bank:-32}),
 act('repair','拿房钱入股','首付更难凑，明年可能分到订单。',{cash:1,cap:-1}),
 act('overtime','先接零工','不用动存款，但下个月还有没有活就难说了。'))
 ];break;
 case 7:pool=[
 scene(10,'钥匙压在桌上','售楼员把钥匙留到傍晚。家里人问，要是明年又裁人，我们还能按月还钱吗？',
 buy('付清首付','首付全用存款付，能应急的钱就少了。'),bridge('借钱凑首付','留下应急钱，几年后连本带利归还。'),
 act('rent','签长期租约','交互助金，锁住租金，暂缓买房。')),
 scene(3,'旧楼里的新住户','房子修好了，楼下却还在施工。住户可以合资接下物业，也能把自己的份额让出去。',
 act('rent','加入长租互助会','帮忙照看楼院，少交一笔互助金。',{cash:1,jobs:-10}),
 buy('买下小户型','首付从积蓄里出，今后按月还贷。'),
 bridge('借款接下房子','另有一笔周转款，和房贷一起压在身上。')),
 scene(11,'离码头两站地','轮渡站旁在卖最后一批小户型。租户互助会在更远的地方，有车接送。',
 bridge('找同事周转买下','手头能留点钱，将来要还两笔债。'),
 buy('动用积蓄买房','不用再赶早班车，现金会紧张。',{cash:1}),
 act('rent','租远一点','押金多些，避开房贷。',{cash:-1,jobs:12})),
 scene(10,'先付哪笔钱','房东想提前续租。桌上的另一份合同写着，就算哪天没了工作，月供也得照还。',
 act('rent','给房东一个准信','交互助金锁定租约，留钱应付停工。'),
 bridge('借钱凑首付','银行收一笔手续费，过几年还本息。',{cash:-1}),
 buy('从账户划走首付','省下周转利息，承担月供。')),
 scene(9,'能放下工具的房间','临街的房子有间小储藏室。要是买下来，合作社就不用另租工具房了。',
 buy('买房兼作仓库','掏出首付，合作社补贴一点租金。',{cash:2}),
 bridge('借款拿下这间房','能收到一笔补贴，也多了一笔债。',{cash:1}),
 act('rent','先长租，保住现金','付互助金，工具另找地方放。',{cash:-1}))
 ];break;
 case 8:pool=[
 scene(12,'银行送来的晚餐','明年要改码头。银行把合同搁在饭盒下，财务总监问，你是舍得让出董事席，还是舍得背债？',
 act('sell','引入外部股东','现金充足，但要交出部分表决权。'),
 act('loan','签下改造贷款','保住持股，几年后连本带利还。'),
 act('save','只用账上余款','不借不卖，改造超支时银行可能入股。')),
 scene(17,'对岸亮了一整夜','邻港的无人泊位通宵卸船。设备商愿意垫款，条件是董事会给它留座位。',
 act('sell','让设备商入股','改造拿到折扣，家族再让出一些股份。',{bank:85,share:-2},'vendor'),
 act('save','分批自筹','自己承担前期测试费，保留控制权。',{bank:-55,cap:4}),
 act('loan','押上码头租约','利息低些，到期还是得一次还清。',{debt:-34})),
 scene(15,'市民基金的空椅子','当年市里买下的股份，今天让你少了几张赞成票。基金希望把新钱投给本地团队。',
 act('loan','用保留岗位的承诺换低息贷款','能省一笔利息，但得留下本地技师。',{debt:-55,jobs:32,bank:-42},'hire'),
 act('save','从留存利润里出','不给基金新承诺，自己扛改造费。'),
 act('sell','接受联合增资','引入资金，进一步稀释周家持股。',{bank:48,share:-1})),
 scene(12,'收紧的信贷','银行刚看完港里的账，收回了原先的报价。外地财团倒是还愿意带钱来。',
 act('loan','接受加息','不用卖股份，贷款到期时要多还钱。',{debt:62}),
 act('sell','接受折价增资','融资少一些，免去到期还款。',{bank:-70}),
 act('save','推迟部分采购','暂留股权，旧吊机检修会少些运力。',{cap:-4,bank:28})),
 scene(13,'还没装好的吊臂','厂商提出用股份抵设备款。老工程师却说，拆一台闲置吊机也能拼出一套备件。',
 act('save','拆机自制备件','不用筹资，先牺牲一点运力。',{cap:-3,bank:45},'spare'),
 act('sell','拿股份换设备','现金少进一些，收到一批新机器。',{cap:6,bank:-130}))
 ];break;
 case 9:pool=[
 scene(13,'开标那天','采购经理摊开投标书。船东只盯装船速度，维修班的人却一直守在门外。',
 act('out','把装卸交给外地公司','扩容快，撤掉本地岗位。'+promise),
 act('in','重建自有技术团队','前期花钱多，留下本地技工。'),
 club('把订单留给合作社','本地招人，扩容较慢。'),invest()),
 scene(9,'从旧车库推来的样机','当年工人合办的维修铺送来一台样机。厂里要的是产能，技师们要的是技术入股的机会。',
 invest(),act('in','只买断设计','港企留下技术，付一笔买断费。',{bank:-68,cap:3,cash:3}),
 act('out','改签外地总包','工期更短，本地班组散了。'+promise),
 club('先签一笔维修单','花钱少，扩容慢，工人有活干。',{bank:28,cap:-2,cash:-1})),
 scene(15,'压在标书下的旧合同','工人代表把当年签好的合同摆上桌。董事们才发现，把工作交出去还要再付一笔钱。',
 act('in','留下原班人马','多买一批工具，免去解约费。',{bank:-45,jobs:30}),
 act('out','付清补偿再外包','裁员费挤占现金，扩容很快。',{bank:-30,cap:2}),
 club('把旧班组转进合作社','增加本地岗位，工程进度偏慢。',{jobs:20,bank:-36}),invest()),
 scene(14,'原厂的钥匙','旧设备的控制柜只能由原厂打开。对方开出续约条件，连操作员也要换成他们的人。',
 act('out','整包交还给厂家','省下解锁费，本地大幅减员。'+promise,{bank:60,jobs:-20}),
 act('in','拆掉旧控制柜','另付改装费，留下自己的技师。',{bank:-92,cap:-3}),
 club('委托合作社重新布线','把时间花在调试上，留下本地订单。',{cap:-3,bank:-26}),invest()),
 scene(13,'留下几张工牌','招工处递来一叠简历。工程师提议提前开班教操作，采购部想一次买齐无人设备。',
 act('in','建厂内实训线','多花一笔工资，扩大技术队伍。',{jobs:45,cap:-2,bank:-58}),
 act('out','采购无人装卸服务','节省人工，失去大批岗位。'+promise,{jobs:-22,cap:3,bank:-58}),
 club('分包给本地工人','工人接手维修，扩容较慢。'),invest())
 ];break;
 case 10:pool=[
 scene(4,'海上等着一艘船','验收就在今晚。船东只肯签一次字，能不能把大单留在北汐，全看码头的装卸能力。',
 order(),crew(),now()),
 scene(14,'潮水退得太快','浅滩挡住了浮吊，租船公司不肯来了。调度员说，只有把夜班的人叫回来试试。',
 act('hire','加钱召回夜班','赶工多招些人，工资比平常贵。',{bank:-42,jobs:18}),
 now()),
 scene(17,'邻港也在报价','对岸给了船东一个更早的开航日。他愿意等到今晚，前提是有人保证靠泊后就能开工。',
 act('rentgear','加价抢一座浮吊','多花租金，赶上验收的把握更大。',{bank:-68}),
 now(),act('hire','给老工人签长期合同','扩容慢些，工人有了长期工作。',{jobs:26,bank:-46},'stable')),
 scene(15,'多出来的泊位','技术总监说，现有运力已经够签约。财务总监要留现金，工人代表想趁机争回夜班。',
 now(),act('hire','给老工人签长期合同','让老工人有份安稳的工作，公司每月多付一笔工资。',{bank:-32,jobs:20},'stable'),
 act('hold','给新设备加一道保险','拿出维护费，今后更能应付邻港竞争。',{bank:-135},'upgrade')),
 scene(4,'船东改了见面地点','验收搬到了外锚地。浮吊可以直接调过去，招来的夜班工人却要另外租船接送。',
 act('hire','派船接工人','保住夜班机会，多一笔接驳费。',{bank:-55}),
 act('rentgear','让浮吊直接去锚地','少付拖船费，临时扩容。',{bank:36}),
 now())
 ];break;
 case 11:pool=[
 scene(15,'桌边要加一把椅子','员工代表带着联名信走进董事会。如果让他们入股，下一轮无人改造就得听他们的意见。',
 buyback(),emp(),res()),
 scene(12,'银行先来敲门','贷款今天到期。财务总监在还款单旁边放了两张支票，一张给股东，一张给技术部。',
 res(),act('buyback','还款后再回购','争取更多表决权，公司可能透支。'),
 act('reserve','还款后更新系统','动用现金，减轻今后被邻港抢单的压力。',{bank:-195},'upgrade')),
 scene(15,'只差几张选票','周家已经不能独自通过决议。一名老股东愿意卖出股份，员工也想用积蓄换一个席位。',
 act('buyback','溢价收购老股','夺回更多股份，公司要付高价。',{bank:-168,share:3}),
 act('workers','让员工带资入股','少花公司现金，周家进一步失去话语权。',{bank:185,share:-2}),
 res()),
 scene(17,'下一班船去哪里','总部收到邻港的无人装船录像。新一轮竞赛已经开始，今天还有权决定钱花在哪儿的人是你。',
 act('reserve','提前升级调度系统','公司少一笔现金，今后更有能力留住客商。',{bank:-178},'upgrade'),
 act('workers','让员工参与改造','分享股权，给老工人留更多时间转岗。',{jobs:22,bank:-46},'stable'),
 res()),
 scene(16,'家里的那本账','家人希望你把散在外头的股份买回来。桌上还放着一封信，码头工人想把夜班一直做下去。',
 act('buyback','和老股东谈回购','折价拿回少量股份，公司出钱。',{bank:88,share:-1}),
 emp(),res())
 ];break;
 default: throw Error('year');
 }
 // Each topic is eligible only in the world that produced it.
 const weights=[
 [1,1,1,1,1],[1,x.auto===0?4:1,1,has('vendor')||has('open')?4:1,1],
 [1,1,1,1,x.fund<400?3:1],[1,1,1,1,1],
 [2,has('open')||x.training?4:1,1,1,1],[1,1,has('ferry')?4:1,craft?3:1,1],
 [1,craft?has('bench')?6:3:0,1,has('open')?4:1,1],
 [1,has('renovate')?4:0,has('ferry')?3:1,1,shop?4:0],
 [1,1,gov?4:0,x.bank<650?3:0,1],
 [1,lab?7:0,x.union?5:0,has('vendor')?5:0,has('hire')?5:1],
 [1,x.cap>=149?1:0,1,x.cap>=165?6:0,1],
 [1,x.debt?4:0,x.share<=50?5:0,1,1]][n];
 let r=draw(x.seed,820+n)*weights.reduce((a,b)=>a+b),i=0;
 while(i<4 && (r-=weights[i])>=0)i++;
 let p=pool[i];
 if(n===9&&has('hire')){
  p.choices=p.choices.filter(o=>o.id!=='out');
  if(!shop)p.choices.push(act('in','和技校共建检修线','保留工位，少花现金，扩容也较慢。',{bank:108,jobs:32,cap:-10},'stable'));
 }
 if(n===11&&!x.debt)p.choices.forEach(o=>{if(o.title==='留下现金')o.desc='保留周转金，暂缓分配。'});
 if(x.v11)p=chain11(x,n,p,act,scene);
 const ready=x.civic?District9.scene(x,n,{...p,key:n*5+i}):{...p,key:n*5+i};
 const edited=B?.v14?copy14.edit(x,n,ready):ready;
 return B?.v16?staff16.revise(x,n,edited,act,n===7?District9.terms(x):null):edited;
}

// ---- bank9
'use strict';
// Self-contained so the exact same settlement can run in a Web Worker.
// All balances in 万. Only local exposures enter this balance sheet.
function createBank9(){
 const R=Math.round,c=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),m=x=>R(x*100)/100;
 function start(){
  return {quality:92,credit:.12,cap:138,policy:-1,foreign:false,stage:0,run:0,ok:0,
   revenues:[],margins:[],first:0,defaulted:0,failed:0,bankRescue:0,stockSold:0,
   listed:0,pain:0,totalSale:0,totalCases:0,bond:0,loan:0,hh:0,deposit:0,loss:0,
   news:'',late:0,cut:0,levy:0,localLoss:0,events:[],level:0};
 }
 // Political choice changes the bank's actual capital and loan mandate only once.
 function hearing(pre,a){
  if(pre.policy!==-1||![0,1,2].includes(a))throw Error('bank hearing');
  return {...pre,policy:a,foreign:a===2,cap:pre.cap+[72,24,110][a],
    credit:c(pre.credit+[-.16,.09,-.10][a],.02,.92)};
 }
 const hardship=q=>c((86-q)/52);
 function add(h,f){
   h.savings+=Math.max(0,f.cash);h.credit+=Math.max(0,-f.cash)+f.principal+f.claim-f.book;
   h.late+=+(f.late>0&&f.cash<0);h.board+=+f.board;h.impair+=f.provision;h.sales+=f.sale;
   h.short+=f.unmet+.10*Math.max(0,-f.cash)+f.paid*.35;
 }
 function book(){return {savings:0,credit:0,late:0,board:0,impair:0,sales:0,short:0,cases:0,aid:0}}
 function close(prev,x,h,y,shock){
  const k={...prev,events:[]},evt=t=>k.events.push(t);
  const old=prev.stage,avg=a=>a.reduce((z,v)=>z+v,0)/a.length;
  const debt=()=>Math.max(0,-x.fund);
  k.revenues=[...prev.revenues.slice(-2),x.tax+x.dues];
  k.margins=[...prev.margins.slice(-2),x.margin-h.aid];
  const base=Math.max(15,avg(k.revenues)),deficit=avg(k.margins)<debt()*.17;
  k.run=debt()?prev.run+1:0;
  if(h.disposal||h.sponsor)evt('重整后的港企不能再透支。'+(h.disposal?'卖掉闲置设备，年运力减少 '+h.disposal+' 万吨。':'')+(h.sponsor?'接管方追加 '+h.sponsor+' 万弥补缺口。':''));
  if(h.forbear)evt('港企一旦倒下，银行会跟着亏损。董事会同意多等一年，暂缓发放新的家庭贷款。');
  let haircut=0,sold=0,stage=old,cut=0,levy=0;
  // An eligible city sells preferred shares to an outside buyer before asking creditors for relief.
  if(!B.protect&&k.run>=2&&debt()>4*base&&x.publicShare>8){
   const units=Math.min(2,x.publicShare-8);
   sold=R(.0075*units*x.value);
   if(sold>0){x.fund+=sold;x.publicShare-=units;k.stockSold+=units;evt('市府折价卖掉 '+units+'% 港企股份，收回 '+sold+' 万。以后居民少领一份股息。')}
  }
  if(!old&&k.run>=2&&debt()>6*base&&deficit){
    stage=1;k.first||=y;k.since=y;k.ok=0;
    evt('市政府还不上债，银行同意延期还款，但不再借钱。市里先减少了公交班次。');
  }else if(old){
    // Principal remains in the treasury balance. A haircut is taken once per workout.
    const paid=debt()===0||x.fund>=prev.fund+Math.max(3,.035*Math.abs(prev.fund));
    k.ok=paid?prev.ok+1:0;
    if(k.ok>=2||!debt()){
      stage=0;k.ok=0;k.run=0;evt('预算恢复自主，市里开始补修停用的车站。');
    }else if(old===1&&y>prev.since&&!paid&&(debt()>8*base||y-prev.since>=2)){
      stage=2;k.defaulted||=y;k.since=y;
      haircut=R(debt()*.44);x.fund+=haircut;
      evt('市政府没能按期还债。债主同意少收 '+haircut+' 万。托管组接管市财政，市长选举照常举行。');
    }
  }
  // Income is already net of routine services. Only savings from cuts are added back.
  const stress=c(debt()/430);
  cut=stage===2?39:stage===1?25:R(10*stress);
  const repair=!stage&&x.fund>100&&prev.quality<85?Math.min(16,R((90-prev.quality)*.65)):0;
  levy=stage===2?Math.min(23,Math.max(0,R(x.profit*.14))):0;
  x.bank-=levy;
  const relief=old?Math.max(0,R(prev.debt*.04)):0;
  x.fund=m(x.fund+cut+levy+relief-repair);
  // No new local borrowing in receivership. Excess arrears are cut by outside creditors.
  if(old===2&&stage===2&&debt()>Math.max(430,12*base)){
    const gap=R(debt()-Math.max(430,12*base));
    if(gap>0){x.fund=m(x.fund+gap);haircut+=gap;evt('托管期间，市里不能再借钱，债主又免了 '+gap+' 万。')}
  }
  k.quality=c(R(prev.quality+.19*(92-prev.quality)-.48*cut+.35*repair),20,98);
  if(prev.quality>=77&&k.quality<77)evt('末班车提前了。下夜班的人得自己凑车钱。');
  if(prev.quality>=60&&k.quality<60)evt('技校停开晚课，社区诊所缩短门诊，旧楼漏雨无人修。');
  if(prev.quality<77&&k.quality>=77)evt('夜班公交恢复，技校又开了晚课。');
  k.stage=stage;k.cut=cut;k.levy=levy;k.repair=repair;k.relief=relief;k.sold=sold;k.haircut=haircut;
  k.debt=debt();k.fund=x.fund;
  const homeLoss=m(h.impair*(prev.foreign?.49:.72)),portLoss=m(Math.max(0,h.firmLoss||0)*.62);
  // Local bank holds a share of the city's bonds. Loss cannot exceed its existing position.
  const cityLoss=m(Math.min(prev.bond,.56*haircut));
  let loss=m(homeLoss+portLoss+cityLoss);
  const netIncome=c(R(.008*prev.hh+.015*prev.loan+.012*prev.bond-5-7*prev.credit+shock*3),-14,10);
  let cap=m(Math.min(210,prev.cap+netIncome-loss));
  let outside=0;
  const localShare=k.foreign?.49:.72;
  k.hh=m(Math.max(0,localShare*h.credit));
  k.loan=m(.66*Math.max(0,-x.bank)+.8*(x.loan||0));
  k.bond=m(Math.min(290,old?Math.max(0,prev.bond-cityLoss):.56*debt()));
  if(prev.policy===0&&cap<64&&stage===0&&!prev.bankRescue&&x.fund>=45){
    x.fund=m(x.fund-45);cap+=45;k.bankRescue=y;evt('担保条款生效，市政府再拨 45 万给银行。');
  }
  if(cap<=0){
    outside=125-cap;cap=125;k.foreign=true;k.failed||=y;
    evt('北汐银行倒闭了。原来的股份一文不值，储户存款和贷款由外地银行接管。');
  }else if(cap<32&&prev.cap>=32)evt('银行暂停高风险贷款，先催收逾期款。');
  k.fund=x.fund;k.debt=debt();
  // Settlement balances held in the local branch, with a binding wholesale funding cost.
  const deposits=m(.62*h.savings+.45*Math.max(0,x.bank)+.36*Math.max(0,x.fund)+110);
  const loans=m(k.hh+k.loan+k.bond);
  const wholesale=m(Math.max(0,loans+.125*deposits-deposits-cap));
  const liquid=m(deposits+wholesale+cap-loans);
  const pressure=c((loans*.128-cap)/135),funding=c(wholesale/900);
  const target=c(.02+pressure*.54+.30*funding+.012*h.late+.012*Math.max(0,loss)+.065*stage+(h.forbear?.34:0)+.06*(cap<70)+.028*shock);
  k.credit=m(c(.49*prev.credit+.51*target+(outside?.35:0),.02,.94));
  k.level=k.credit>.55||cap<45?2:k.credit>.28||stage||cap<95?1:0;
  if(k.level>prev.level)evt(k.level===2?'银行提高了贷款要求，港口公司借钱也得增加抵押。':'银行提高了房贷要求，买房要查首付来源和工资单。');
  if(!k.level&&prev.level)evt('银行恢复正常放款。');
  k.listed=m(Math.min(9,.54*prev.listed+h.sales));
  k.pain=m(c(.54*prev.pain+.46*(.09*h.short+.11*h.board+.20*h.sales+.15*h.late),0,10));
  k.totalSale+=h.sales;k.totalCases+=h.cases;
  if(!k.events.length&&h.sales)evt('今年有 '+h.sales+' 套住房被迫出售，附近的房价也受到影响。');
  if(!k.events.length&&h.cases)evt('今年有 '+h.cases+' 户居民申请破产。'+(homeLoss>0?'银行预计有些贷款收不回来。':''));
  Object.assign(k,{cap:m(cap),late:h.late,cases:h.cases,sale:h.sales,loss,cityLoss,portLoss,homeLoss,netIncome,deposit:deposits,
    outside:m(outside),liquid,wholesale,aid:m(h.aid),assets:m(loans+liquid),year:y});
  if(y===2030)k.events.unshift(['市政府给银行注资 72 万，还答应在银行遇到困难时再帮一次。','本地股东补入 24 万，银行先复核贷款。','外地银行注入 110 万，贷款审批交给总行。'][k.policy]);
  k.news=k.events.join('');
  if(!Number.isFinite(k.fund+k.assets+k.credit)||Math.abs(k.assets-k.cap-k.deposit-k.wholesale)>.011)throw Error('unbalanced bank');
  return k;
 }
 return {start,close,add,book,hardship,hearing};
}
const Bank9=createBank9();

// ---- kernel82

// Full equity belongs in net worth. Only a forced exit converts it to spendable money.
// BX13/14 save codes retain their original private-company accounting.
const LIN_OWNERSHIP=.40, PRIVATE_RECOVERY=.50, PORT_RECOVERY=.80;
const roundBook=n=>Math.round(n*100)/100;
const staff16=require('./ownership16.cjs');
const kin22=require('./family22.cjs'),path23=require('./path23.cjs'),path24=require('./path24.cjs');
const gen18=require('./generation18.cjs');
const ent19=require('./enterprise19.cjs');
const ent20=require('./enterprise20.cjs');
const career17=require('./career17.cjs');
const startup=require('./venture.cjs');
const MAJOR_SHARE16=6;
function isMajor16(share,stock){return share>=MAJOR_SHARE16&&stock>=100}
function linPrivateEquity(venture,merged,current,share=LIN_OWNERSHIP){
 if(merged||!venture)return 0;
 return current?roundBook(share*venture):LIN_OWNERSHIP*Math.min(venture,5);
}
function linExitValue(book,port,current){
 if(!port&&!current)return book;
 return roundBook(book*(port?PORT_RECOVERY:PRIVATE_RECOVERY));
}
function makeYouthCode10(){
'use strict';
// V10 | money in 10,000. Only the child attached to a household is ranked, not the estate of the living parent.
const m=x=>Math.round(x*100)/100,clip=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
function tryHouse(f,idx,y,x,t,income,previous,wasStable,u,opt){
 if(opt.noRebuy||idx===1&&opt.linRent||f.owner||!(f.firstSale||f.relocationSale)||y-Math.max(f.firstSale||0,f.relocationSale||0)<2||f.sale||!f.secure||!wasStable||f.good<2||
    f.claim||f.board||f.help||f.badLast&&y-f.badLast<5||t>.76)return;
 const rate=.041+.036*t,fee=m(.025*x.home),minDown=m(((opt.strict?.35:.24)+.16*t+.04*!!x.foreign9)*x.home);
 const safePay=Math.min(previous,income)+Math.min(.5,x.per*.40);
 const factor=B.loan?B.factor(rate,360)*12:rate/(1-(1+rate)**-20),down=m(Math.max(minDown,x.home-.58*safePay/factor));
 const loan=m(x.home-down),annual=m(factor*loan),buffer=Math.max(4,1.5*annual);
 if(loan<0||f.cash<fee+down+buffer+(idx===1&&y<2052?(opt.tuitionReserve||0):0)||annual>safePay*.58+.01||opt.strict&&f.good<3)return;
 // Don't assume everyone with access to credit wants a second mortgage.
 if(u>clip(.60+.1*(x.rent-annual)-.32*t+.06*(f.good-2),.12,.92))return;
 const prev=f.cash;
 f.cash=m(f.cash-fee-down);f.cost=annual;f.reset=y;f.rate=rate;f.principal=loan;f.owner=true;f.refi=0;if(B.loan)B.originate(f,y+1,30,rate);
 if(Math.abs(f.cash+x.home-loan-(prev-fee))>.011||f.sale||f.cash<buffer-.01)throw Error('rebuy ledger');
 return {y,price:x.home,fee,down,loan,annual,remaining:f.cash};
}
const kinds=['未就业','短工','港口与物流','机电技术','专业服务','公共部门','企业管理','自主经营','靠资本收入生活'];
// The old public-sector job (5) stays intact for BX13/14. New roles start at 9.
const specialist15=['律所实习','执业律师','住院医师培训','住院医师','医学研究生'];
const publicTitles=['市政府科员','中学教师','社区民警'];
const regularArts=['驻唱歌手','自由画师','职业球员'],starArts=['知名歌手','知名画家','职业球星'];
function artsPath(kids,r,stress){
 // The disjoint slots sum to at most 101 * .0095. No second lottery on graduation.
 // Access to local team sport relies less on private tuition than music and painting.
 let ticket=r(0,1510);
 for(const k of kids){
  const wealth=Math.max(0,k.asset),means=wealth/(wealth+90);
  const art=.00055+.00650*means;
  const sport=(.00190+.00055*means)*(1-.32*clip(stress,0,1));
  if(ticket<art+sport){
   k.arts=ticket<art?12+Math.floor(2*r(k.j,1511)):14;
   k.breakout=r(k.j,1512)<.005?Math.max(2057,k.finish+1):0;
   break;
  }
  ticket-=art+sport;
 }
}
const schools=['直接就业','职业学校','大学','海外深造'];
function makeGeneration10(o,seed,homes,L,Z,opt,draw){
 const detail=!!opt.detail,plan=opt.plan||'base',N=101;
 if(!homes||!o.bank9||!o.citizens)throw Error('requires a BX9/91 city');
 const families=[null,L,Z,...homes.map(h=>h.f)],prior=families.map((f,j)=>j===1?o.pay:j>=3?homes[j-3].pay:0),steady=families.map(f=>!!f?.secure);
 let kids=[],rebuy=null,spending=0,treasury=0,tax=0,last=null,reSold=0,escrow=0;
 const r=(j,k)=>draw(seed,3000000+2048*j+k);const nDraw=(j,k)=>draw(seed,28000000+768*j+k);
 const paid=(j,x)=>j===0?x.sCash:families[j].cash;
 function debit(j,x,amount){
   const a=paid(j,x);
   if(amount<0||amount>Math.max(a,0)+.005)throw Error('transfer > liquid assets');
   if(j===0)x.sCash=m(a-amount);else families[j].cash=m(a-amount);
 }
 function createChildren(q){
  const {x,ai,y,L,Z,shift}=q, strain=x.strain9||0;
  let candidates=[];
  for(let j=0;j<N;j++){
   const h=families[j],cash=paid(j,q),hard=h&&!!(h.board||h.claim||h.cash<0);
   const privateStake=j===1&&B.v15?linPrivateEquity(q.venture,q.merged,true,q.linRatio):0;
   const asset=cash+privateStake+(j===0?q.fixed:(h.owner?x.home-h.principal:0)-h.claim)
               +(j===2?x.share:j===1?q.liShare:0)*q.firmValue/100;
   const access=opt.blind?.04:j===0?(o.active?.15:.07):j===1?(shift?.064:o.coop?.047:.008):j===2?(x.share>50?.20:x.share>0?.11:.055):
          .012+.018*homes[j-3].g+.018*homes[j-3].skill;
   const life=B.modern?B.effect(j):{work:0,loss:0};
   const outside15=B.v15&&j===2?(B.outside||0)+q.zhBusiness:0;
   const c={j,raw:cash,asset:asset+B.title(j,q.firmValue)+outside15,access:access-life.loss*.34+(j===1&&B.prep===1?.06:0),hard,drive:r(j,1),ability:clip(r(j,2)-life.loss+(j===1?(B.prep===1?.14:B.prep===2?.055:0)+(B.tutoring?.11:0):0),0,1),early:life.work,risk:r(j,3),prefer:r(j,4),tie:r(j,5),bonus:0,
    school:0,finish:2052,degree:0,grant:0,gift:0,shares:0,passive:0,wage:0,wealth:0,cash:0,biz:0,started:0,closed:0,success:0,
    role:0,stable:0,firstJob:0,changes:0,lost:0,gap:0,bad:0,legacy:0,capSum:0,labor:0,spent:0,years:(detail||opt.study17)&&j<3?[]:null};
   if(asset<26&&cash<19)candidates.push(c);
   if(B.life18)gen18.life(c);kids.push(c);
  }
  // The competing grants use exactly the same eligibility, order and budget ceiling.
  const prog=['study','stake','mix','even'].includes(plan);
  let appropriation=prog&&x.control9!==2?Math.min(100,Math.max(0,Math.floor((x.fund-30)/5)*5)):0;
  candidates.sort((a,b)=>a.asset-b.asset||a.tie-b.tie);
  for(const k of candidates){
    if(appropriation<5)break;
    appropriation-=5;k.bonus=5;
  }
  if(plan==='even'){
    // Same eligible set and total actual new spending as the paired education run.
    const count=kids.filter(k=>k.bonus>0).length;
    let left=Math.round(100*opt.cap),n=count;
    for(const k of candidates)if(k.bonus>0){const grant=Math.floor(left/n--);k.bonus=grant/100;left-=grant}
    if(left!==0)throw Error('budget allocation');
  }
  if(B.v15){
   // Net family wealth before tuition and intergenerational transfers.
   const byAssets=kids.slice().sort((a,b)=>a.asset-b.asset||a.tie-b.tie);
   for(let p=0;p<N;p++)byAssets[p].group15=p<20?0:p<81?1:2;
   artsPath(kids,r,strain);
  }
  const queue=kids.slice().sort((a,b)=>a.raw-b.raw||a.tie-b.tie);
  let basic=0,basePool=Math.min(35,Math.floor(Math.max(0,x.fund-20)*.15));
  for(const k of queue){
   const j=k.j, fam=families[j],avail=k.hard?0:Math.max(0,paid(j,q)-3-(j===2?q.pledge:0));
   if(B.v17)career17.profile(k,r,!opt.blind&&(j===2?x.share:j===1?q.liShare:0)>50&&x.bank>0);
   if(B.v22)kin22.profile(k,r);
   let program=null;if(B.v23)path23.init(k,B.tech23,r);
   const menu24=B.v24?[null,null,null,null]:null;
   if(menu24)path24.prepare(k,r);if(B.v27)NorthJobs.guide(k,B,nDraw);
   const needs=k.raw<7&&k.asset<26,base=needs?Math.min(1,basePool):0;
   const vocational=o.training||o.apprentice;
   const assist=needs?Math.min(q.reserve,2):0;
   const grant=plan==='study'?k.bonus:plan==='mix'?k.bonus*.5:0;
   const starter=plan==='stake'||plan==='even'?k.bonus:plan==='mix'?k.bonus*.5:0;
   const tuition=[0,vocational?2.5:3.5,8,22];
   let best=.52+.28*r(j,8)+.22*k.hard+.065*k.early,which=0;
   // Read-only traces. No new shocks, no different outcomes or amounts.
   const audit=B.v22&&(detail||opt.aggregate);
   let affordable=0,admitted=0;
   const options23=audit&&k.years?[]:null;
   for(let d=1;d<=3;d++){
    const bill=Math.max(0,tuition[d]-base-assist-grant);
    if(bill>avail+.0001){if(options23)options23.push('cost');continue}
    affordable++;
    const chance=clip([0,.9,.42,.29][d]+.68*(k.ability-.5)+.22*(k.drive-.5)+k.access+.001*Math.min(100,Math.max(0,k.raw))-.18*strain+(j===1&&d===1&&B.prep===2?.12:0),.035,.985);
    if(r(j,8+d)>chance){if(options23)options23.push('miss');continue}
    if(options23)options23.push('admitted');admitted++;
    const value=[0,.61,.695,.76][d]+.37*k.drive+.18*(r(j,15+d)-.5)+.10*ai+.045*(d===1&&vocational)
        -.24*bill/Math.max(1,avail)-.045*(d>=2&&x.jobs<880)-.095*strain;
    // Family preferences change take-up after admission, never waive tuition or guarantee a place.
    const guidance=j!==1?0:d>1?((B.prep===1?.095:0)+(B.tutoring?.095:0)):(B.prep===2?.135:0);
    const offer=B.v23&&!B.v24?path23.program(k,d,avail-bill,r,ai):null;
    const score=value+guidance+(offer?offer.bonus:0)+(B.v17?career17.education(k,d):0);
    if(menu24)menu24[d]={rank:score+NorthJobs.boost(k,d,k.wish)};
    else if(score>best){best=score;which=d;program=offer}
   }
   // Simulated Beixi education pipeline. Extra training and living costs are
   // paid from the same budget as other study. No fee is charged twice.
   let surcharge=0;
   if(B.v23){
    if(menu24){
     const result=path24.decide(k,r,q,opt,avail,tuition,base+assist+grant,menu24,best);
     which=result.d;program=result.program;
    }
    path23.assign(k,which,program,r);
    if(menu24){k.reason23=k.reason24;k.subject=k.entrance=path24.titles[k.major];k.wishName=path24.titles[k.wish];k.withoutAI=k.wishName}

    if(B.v27)NorthJobs.enrol(k,which,nDraw);surcharge=program?.surcharge||0;
    if(k.specialty===2&&avail>=Math.max(0,tuition[which]-base-assist-grant)+surcharge+3.4+(k.retryFee||0)&&r(j,1515)<.2){k.postgrad=true;surcharge+=3.4}
   }else if(B.v15&&which>=2&&!k.arts){
    const moneyLeft=avail-Math.max(0,tuition[which]-base-assist-grant);
    const interest=r(j,1513),med=interest<.105,track=med?2:1;
    const cost=med?2.3:1.1;
    const capacity=clip(moneyLeft/24,0,1);
    const admit=.22+.40*k.ability+.12*k.drive+.19*capacity-.1*strain;
    if(interest<.205&&moneyLeft>=cost&&r(j,1514)<admit){
     k.specialty=track;surcharge=cost;
     if(med&&moneyLeft>=cost+3.4&&r(j,1515)<.2){k.postgrad=true;surcharge+=3.4}
    }
   }
   const cost=tuition[which]+surcharge,aid=Math.min(cost,base),reserved=Math.min(cost-aid,assist),extra=Math.min(grant,cost-aid-reserved);
   basePool-=aid;basic+=aid;q.reserve=m(q.reserve-reserved);
   spending+=extra+starter;
   const family=m(cost-aid-extra-reserved+(k.retryFee||0));
   if(B.v24&&family>avail+.011)throw Error("education reserve");
   debit(j,q,family);
   k.school=which;k.fee=family;k.grant=m(aid+reserved+extra);k.starter=starter;
   k.finish=2052+[0,1,4,5][which];
   const graduation=clip(.76+.26*(k.ability-.5)+.12*k.drive-.14*strain-.10*k.hard+(j===1&&B.prep===2&&which===1?.08:0),.33,.98);
   k.degree=B.v23?0:which&&r(j,23)<graduation?which:0;
   if(audit){
    k.eduReason=k.degree?0:which?3+which:!affordable?1:!admitted?2:3;
    if(options23)k.edu23={options:options23,hard:!!k.hard,early:!!k.early,capacity:avail,stress:strain,graduation:B.v23?null:graduation};
   }
   if(k.specialty===2)k.finish=2057;
   if(B.v24)k.finish+=k.delay;
   if(!B.v23&&which&&!k.degree)k.finish=2052+Math.ceil((k.finish-2052)*.6);
   if(B.v17&&!B.v23)career17.subject(k,r);
   // One completed cash transfer at adulthood. A parent cannot borrow to make this gift.
   const free=k.hard?0:Math.max(0,paid(j,q)-10-(j===2?q.pledge:0));
   k.gift=opt.noGifts||r(j,24)>.77?0:m((opt.giftScale??1)*free*(.055+.16*r(j,25))*(B.v22?k.helpScale:1));
   debit(j,q,k.gift);
   k.cash=m(k.gift+k.starter);
   if(Math.abs(k.raw-paid(j,q)-family-k.gift)>.015)throw Error('family budget');
  }

  q.publicCost=m(basic+spending);treasury=q.publicCost;
 }
 // The child has a beneficial interest in the remaining family holding, not an extra issue of shares.
 function distribute(j,gross){
  if(!kids.length)return gross;
  const amount=m(kids[j].ratio*gross);
  kids[j].distribution=amount;
  const parent=m(gross-amount);
  if(parent<0||m(parent+amount)!==gross)throw Error('stock flow');
  return parent;
 }
 function close(q){
  const {x,y,L,t,job}=q;q.sCash=m(q.shen-q.fixed);q.publicCost=0;
  if(L.sale&&rebuy)reSold++;
  if(y===2052)createChildren(q);
  const rr=B.v26&&B.move26.away?0:tryHouse(L,1,y,x,t,job.pay,prior[1],steady[1],r(1,80+y-2039),opt);
  if(rr&&!rebuy)rebuy=rr;
  steady[1]=job.secure;prior[1]=job.pay;
  // Same re-entry underwriting for neighbouring households that have lost a home.
  for(let j=3;j<N;j++){
   const h=homes[j-3],f=h.f;
   if(f.firstSale)tryHouse(f,j,y,x,t,h.pay,prior[j],steady[j],r(j,80+y-2039),opt);
   prior[j]=h.pay;steady[j]=f.secure;
  }
  q.shen=m(q.sCash+q.fixed);
  return q;
 }
 function year(k,q){
  const {x,y,t,ai}=q,j=k.j,at=128+(y-2052)*64,u=b=>r(j,at+b);
  if(B.v23){q.missed23=undefined;path23.year(k,q,r)}
  const familyShare=j===2?x.share:j===1?q.liShare:0,control=familyShare>50&&x.bank>0;
  if(y===2052)k.ratio=!opt.noGifts&&(!B.v22||k.helpScale>0)&&!k.hard&&familyShare>0&&u(31)<(.38+.36*k.prefer)?(.12+.24*u(32))*(opt.giftScale??1):0;
  k.shares=k.ratio*familyShare;
  let before=k.cash;const last=k.role;
  const dividend=k.distribution||0;
  const cap=m(.022*Math.max(0,k.cash-1)+dividend);
  k.distribution=0;
  const rent=clip(.43*x.rent,.6,2.4),essential=m(1.75+(B.life18?gen18.homeCost(k,q,rent)+gen18.childcare(k):rent));
  const stress=x.strain9||0,market=clip((x.jobs-970)/1400+(x.spend-100)/340,-.19,.12);
  const contacts=opt.blind?.04:j===2&&x.share<=0?.045:k.access;
  let role=0,work=0,founder=0,expense=0,spent=0;
  if(k.postgrad&&k.degree&&y>=k.finish&&(!B.life18||y<k.finish+3)){
   // Postgraduate board and tuition were prepaid. This is not a salaried job.
   role=22;
  }else if(y>=k.finish){
   const prof=k.degree>=2,qualified=k.degree>0;
   // Compare noisy offers for different occupations. Job loss and re-entry use distinct streams.
   const portable=contacts+.12*(k.ability-.5)-.12*stress-.04*t;
   const controlOffer=control&&!opt.blind&&(!B.v22||!k.estranged);
   const available=before+cap;
   if(B.v15&&k.arts){
    // Entry happens once. Another year in the field never buys a second chance at fame.
    role=k.arts;
    if(k.breakout&&y>=k.breakout)role+=3;
    work=m(role>=15?65+210*u(36):u(37)<.86?2.3+2.25*u(36):5+3*u(36));
    if(B.v23&&role<14)work=m(work*(1-B.tech23.office*(role===13?.40:.22)*(1-.65*k.digital)));
    }else if(B.life18&&j===2&&controlOffer&&!k.biz&&x.bank>80&&r(j,1465)<(k.specialty?.18:.64)){
    role=27;work=m(7.5+2.25*u(33));x.bank=m(x.bank-work);
   }else if(B.v15&&prof&&k.specialty&&!k.biz&&!k.leftTrack){
    const med=k.specialty===2;
    const license=med?21:19,training=license-1;
    const support=clip(available/5,0,1);
    const start=last!==training&&last!==license;
    const continueStudy=clip(.31+.30*k.ability+.11*k.drive+.26*support-.10*stress,.16,.99);
    const qualifiedNow=last===license||last===training&&u(42)<.32+.36*k.ability+.11*k.drive;
    const cut=B.v23?B.tech23.office*(1-.65*k.digital)*(med?.035:start?.33:.20):0;
    if(cut&&!qualifiedNow&&u(41)<continueStudy&&u(41)>=continueStudy-cut)q.missed23=training;
    if(med&&k.nStudy===1&&q.nJobs?.some(x=>x.p.id===1&&x.eligible.has(k.j))&&last!==license&&last!==training&&u(41)<.46){k.leftTrack=y;k.leftAfterTraining=false}
    else if(qualifiedNow||u(41)<continueStudy-cut){
     role=qualifiedNow?license:training;
     work=m((qualifiedNow?(med?8.35:9.55):(med?4.1:3.35))+(u(43)-.5)*(qualifiedNow?2.1:1.15));
     if(B.v23)work=m(work*(1+B.tech23.office*(.12*k.digital-(med?.02:qualifiedNow?.075:.21))));
    }else{k.leftTrack=y;k.leftAfterTraining=!start}
   }
   if(!role&&B.v17){
    let backup=null;
    if(!k.biz){
     if(q.v22)q.shopOffer=k.started?null:kin22.offer22(k,q,'shop',Math.min(16,3+.16*Math.max(0,available-5)));
     backup=career17.choose(k,q,u,contacts,controlOffer,available,essential,cap,market,stress,j===1&&o.coop);
     if(backup.investment){if(q.v22)before=m(before+kin22.give(k,q,q.shopOffer));expense=backup.investment;k.biz=expense;k.started=y}
    }
    if(!k.biz){role=backup.role;work=backup.pay}
   }
   if(!B.v17&&!role&&B.v15&&qualified&&!k.biz){
    // 9 and 10 require university. Police require vocational education or above and training.
    const retained=last>=9&&last<=11;
    const chance=clip((prof?.073:.034)*(.60+.80*k.ability)*(1-.56*stress)*(x.fund<0?.65:1),.006,.12);
    if(u(38)<(retained?.968-.07*stress:chance)){
     role=retained?last:prof?9+Math.floor(u(39)*3):11;
     work=m([6.45,6.20,6.55][role-9]+.65*(u(40)-.5)+.12*Math.min(4,retained?k.stable:0));
    }
   }
   if(!B.v17&&!role&&!k.biz&&!k.started&&available>=5.2){
    const appetite=.018+.115*k.risk**2+.029*qualified+.02*(k.lastTrouble||0)+.028*(j===1&&o.coop)+.02*market;
    if(u(13)<appetite*(1-.58*t)){
     const equity=m(Math.min(16,3+.16*(available-5)));
     expense=equity;k.biz=equity;k.started=y;
    }
   }
   if(k.biz>0){
    const fail=clip(.19+.15*t-market*.4-.06*k.ability-.06*contacts,.06,.47);
    if(u(14)<fail){k.biz=0;k.closed=y}
    else{
     const boom=clip(.10+.11*k.ability+.055*qualified+.07*contacts+market*.38,.025,.42);
     const factor=u(15)<boom?1.85+1.55*u(16):.72+.57*u(16)+.09*ai;
     k.biz=m(Math.min(1200,k.biz*factor));
     role=7;founder=m(Math.min(45,2.15+.32*k.biz+1.2*u(17)));
    }
   }
   if(B.v17&&!role&&k.closed===y){
    // After losing the stake there is no second start. Search using the same offers.
    if(k.path&&k.path.at(-1)?.year===y)k.path.pop();
    const fallback=career17.choose(k,q,u,contacts,controlOffer,before+cap-expense,essential,cap,market,stress,j===1&&o.coop);
    role=fallback.role;work=fallback.pay;
    if(k.path)k.path.at(-1).reason='生意没能继续，'+k.path.at(-1).reason;
   }
   if(!B.v17&&!role&&cap>=essential*1.1&&u(18)<.34+.31*(last===8)){role=8}
   if(!B.v17&&!role){
    let best=-1;
    for(let d=2;d<=6;d++){
     if(B.v15&&d===5)continue;
     if(d===3&&!qualified&&last!==3||d===4&&!prof&&last!==4||d===6&&!controlOffer&&!prof&&k.stable<3)continue;
     const keep=+(last===d),base=d===2?.61:d===3?.61:d===4?.54:d===5?.12:.08;
     const risk=d===2?.58:d===3?.15:d===4?.28:d===5?.14:.18;
     const prior=d===6&&controlOffer?.52:d===5&&j===0&&o.active&&!opt.blind?.18:0;
     const odds=clip(base+portable+prior+market*(d===5?.3:1)-ai*risk+keep*.34+.06*(k.degree===3)
         -.11*(d===5&&x.fund<0)-.16*(d===6&&x.bank<0),.025,.98);
     if(u(d)>odds)continue;
     const pay=(d===2?4.65:d===3?6.35:d===4?8.85:d===5?6.25:10.15)+.85*(u(d+20)-.5)+.57*(k.degree===3)+.21*Math.min(k.stable,4);
     const score=pay+.95*keep+1.45*(d===5)*(1-k.risk)+2.50*u(d+7);
     if(score>best){best=score;work=m(pay);role=d}
    }
    if(!role&&u(19)<.68){role=1;work=m(1.3+1.88*u(20))}
   }
   if(B.v17){
    if(role===25)k.trained=true;
    k.tenure=role>=2&&!path24.gig(role)?(role===last?k.tenure+1:1):0;
    if(k.path&&k.path.at(-1)?.year!==y)k.path.push({year:y,last,role,reason:role===7?'继续经营':role>=18?'继续专业训练或执业':'走文体路线',options:[]});
   }
   if((role>=2&&role<=7||role>=9)&&!path24.gig(role)){
    if(q.v22&&!k.employed22&&role!==7&&role!==22)before=m(before+kin22.give(k,q,kin22.offer22(k,q,'job',essential)));
    if(q.v22&&role!==22)k.employed22||=y;
    k.firstJob||=y;if(k.previous&&k.previous!==role)k.changes++;
    k.previous=role;k.stable++;
   }else{
    if((last>=2&&last<=7||last>=9)&&!path24.gig(last)&&path24.unstable(role))k.lost++;
    k.stable=0;
   }
   k.lastTrouble=+path24.unstable(role);
   if(j<3&&last===6&&role===11)k.managePolice=true;
   if(B.v25){
     const fragile=path24.unstable(role);
     const support=B.insure25(j,m(work+founder-1.75),!fragile,2,Math.max(0,essential-1.75));
     k.aidYear25=Math.max(0,support);k.feeYear25=Math.max(0,-support);
     before=m(before+support+B.split25[j]);
   }
   const free=m(before+cap+work+founder-expense);
   const bill=m(essential+(u(30)<.052?2:0)+.19*Math.max(0,work+founder+cap-essential));
   if(free<essential)k.gap++;
   spent=m(Math.min(free,bill));
  }
  if(B.v25&&(y<k.finish||role===22)){
    B.insure25(j,0,false,3);before=m(before+B.split25[j]);k.aidYear25=k.feeYear25=0;
  }
  if(B.life18&&gen18.mature(k,y))gen18.service(k,q,spent,essential);
  k.passive=cap;k.capSum=m(k.capSum+cap);k.essential=essential;
  k.labor=m(k.labor+work+founder);k.wage=m(work+founder);
  // Whole-program fees include board while studying. No independent wage during study.
  k.cash=m(before+cap+work+founder-spent-expense);k.spent=m(k.spent+spent);
  if(k.cash<0||!Number.isFinite(k.cash+k.biz+cap))throw Error('youth money');
  if(y>=(B.end18||2058)-1)k.capFloor=Math.min(k.capFloor??Infinity,cap/essential);
  if(B.v24)path24.record(k,q,role);
  if(B.v23)path23.record(k,q,work,role);
  if(role>=40&&role!==k.role){k.nCareer??=[];k.nCareer.push({year:y,role,label:career17.jobs[role]})}
  k.role=role;
  if(k.years)k.years.push({y,status:y<k.finish?(k.specialty===1?'读法律':k.specialty===2?'读医':'在读'):B.v17?career17.jobs[role]:role>=18?specialist15[role-18]:role>=15?starArts[role-15]:role>=12?regularArts[role-12]:role>=9?publicTitles[role-9]:kinds[role],income:k.wage,passive:cap,...(B.v25?{relief25:k.aidYear25,insurance25:k.feeYear25,civic25:B.split25[j]}:{}),expense,spent,cash:k.cash,biz:k.biz,share:m(k.shares)});
 }
 function endYear(q){
  const {x,y,t,L,ai}=q;
  if(B.v17)q.openTraining=!!(o.training||o.apprentice);
  if(B.v22&&y>=2052){
   if(B.v24){
    q.v24=true;q.noGig24=!!opt.noGig24;
    let count=0;for(const k of kids)if(path24.gig(k.role))count++;
    q.gigLoad24=Math.min(.85,count/32);
   }
   q.v22=true;q.tech23=B.tech23;q.parents=families;q.sCash=m(q.shen-q.fixed);q.pubDraw=r;
   q.noGifts=opt.noGifts||opt.noSupport22;q.giftScale=Math.min(1,Math.max(0,opt.giftScale??1));
  }
  if(B.v27&&y>=2052){q.nDraw=nDraw;NorthJobs.vacancies(B,q,kids,nDraw)}
  if(y>=2052)for(const k of kids){
    year(k,q);
    if(k.j<3){q.school[k.j]=+(k.school>0);q.child[k.j]=!!k.stable}
  }
  if(B.v27&&y>=2052){
   const rec=B.path26.at(-1).north;rec.placements=kids.filter(k=>k.role>=40).length;
   rec.campus=kids.filter(k=>k.nCampus==='北汐大学'&&k.intake24<=y).length;
   rec.courses=kids.filter(k=>k.nProgram&&k.intake24<=y).length;
   for(const p of rec.projects)p.hires=kids.filter(k=>NorthJobs.roles[k.role-40]?.[1]===p.id).length;
  }
  if(y>=2052&&B.life18)gen18.families(kids,q,r);
  if(y===(B.end18||2058))last=q;
  return q.shen;
 }
 function finish(){
  const q=last,{x,firmValue,zhBusiness,merged,venture,linRatio}=q;
  const pack=[];
  for(const k of kids){
   const j=k.j,h=families[j],familyShare=j===1?q.liShare:j===2?x.share:0;
   const deposits=j===0?m(q.shen-q.fixed):h.cash;
   const equity=j===0?q.fixed:h.owner?m(x.home-h.principal):0;
   const debts=j===0?0:h.claim;
   const ordinary=m(k.shares*firmValue/100);
   const familyBook=m(familyShare*firmValue/100);
   const business=j===2?zhBusiness+(B.outside||0):j===1?linPrivateEquity(venture,merged,B.v15,linRatio):0;
   const direct=B.title(j,firmValue),gifted=!opt.noGifts&&(!B.v22||k.helpScale>0)&&B.kind==='personal'&&r(j,47)<.45?.25*direct:0;
   const parentalNet=m(deposits+equity+familyBook+business-debts+direct);
   const title=m(ordinary+gifted),personal=m(k.cash+title+.70*k.biz+(k.homeNet||0));
   // Partial succession at the observation date. Protected housing rights are never liquid cash.
   const transferable=Math.max(0,Math.min(parentalNet-title,Math.max(0,deposits-5)+Math.max(0,equity)+familyBook+direct-title+business));
   const inherit=r(j,45)<(opt.estate??.18)&&!debts;
   const ratio=inherit?.40:0;
   const legacy=m(ratio*transferable);
   const liquid=m(Math.min(legacy,ratio*Math.max(0,deposits-5)));
   const taxDue=m(Math.max(0,legacy-30)*(opt.tax||0));
   tax+=taxDue;
   const net=m(personal+legacy-taxDue);
   const residual=m(parentalNet-title-legacy);
   if(Math.abs(net+residual+taxDue-(parentalNet+k.cash+.70*k.biz+(k.homeNet||0)))>.03||legacy<0||title>familyBook+direct+.01)throw Error('succession balance');
   k.inherited=+(legacy>0);k.legacy=legacy;k.tax=taxDue;k.parent=residual;
   k.equity=title;k.personal=personal;k.net=net;
   k.liquid=m(k.cash+Math.max(0,liquid-taxDue));
   k.family=m(residual+net);
   if(opt.aggregate)B.homes[j]=k;
   else if(B.modern)B.homes[j]={cash:deposits+k.cash-debts,family:k.family,owner:!!h?.owner,principal:h?.principal||0,months:h?.months||0,rate:h?.rate||0,reset:h?.nextRate||0,
     mPay:h?.mPay||0,firm:familyBook+direct,role:k.role,edu:k.degree,skill:k.ability,pressure:B.strain[j],contact:k.access,pre:o.starts[j],net:k.net};
   k.capCover=+(k.capFloor>=1);k.five=+(k.liquid>=5*k.essential);
   k.reserve3=+(k.liquid>=3*k.essential);
   k.runway=m(k.liquid/k.essential);
   k.worthNoHeir=personal;
   k.full=m(personal+(debts?0:.40*transferable));
   k.success=+(k.biz>=30);k.byWork=+(k.stable>=2&&k.wage>=k.essential);
   k.parentStart=o.starts[j];
   pack.push(k);
  }
  function rank(field,tag){
   const q=pack.slice().sort((a,b)=>a[field]-b[field]||a.tie-b.tie);
   q.forEach((v,i)=>{v[tag]=i+1});
  }
  rank('parentStart','from');rank('net','to');
  if(opt.study17){
   for(const k of pack){k.flow17=m(k.wage+k.passive);k.workOnly=m(k.labor)}
   rank('flow17','incomeRank');rank('workOnly','laborRank');
  }
  if(!opt.aggregate||opt.study17||B.v18){rank('personal','beforeEstate');rank('full','allEstate');rank('family','familyRank');rank('liquid','liquidRank')}
  const credentials=[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]];
  let bottom=0,top=0,leap=0,fall=0,arts=0,stars=0,civil=0,sports=0,group15=-1;
  const matrix=Array(9).fill(0),tier=rank=>rank<=20?0:rank<=81?1:2;
  for(const k of pack){
    if(k.role>=18&&k.role<=22)credentials[k.group15][k.role-18]++;
    else if(k.role>=12&&k.role<=17){arts++;group15=k.group15;sports+=+(k.arts===14);stars+=+(k.role>=15)}else if(kin22.civil(k.role))civil++;
    const a=tier(k.from),d=tier(k.to);
    matrix[3*a+d]++;bottom+=+(a===0&&d===0);top+=+(a===2&&d===2);leap+=+(a===0&&d===2);fall+=+(a===2&&d===0);
    if(!Number.isFinite(k.parentStart+k.net+k.full+k.to))throw Error('rank');
  }
  if(B.modern&&!opt.aggregate)for(const h of B.homes)if(!Object.values(h).every(v=>typeof v==='boolean'||Number.isFinite(v)))throw Error('invalid closing book '+JSON.stringify(h));
  if(matrix.slice(0,3).reduce((a,b)=>a+b)!==20||matrix.slice(3,6).reduce((a,b)=>a+b)!==61)throw Error('transition');
  return {matrix,bottom,top,leap,fall,credentials,arts,stars,civil,sports,group15,spending:m(spending),treasury,tax:m(tax),rebuy,reSold,owned:+L.owner,
    parentSale:L.firstSale,prices:x.home,deeds:x.share,ai:q.ai,children:opt.all||opt.study17?kids:kids.slice(0,3)};
 }
 return {close,endYear,finish,distribute};
}

return makeGeneration10}
const makeGeneration10=makeYouthCode10();
function createKernel82(kind){const F={};
F["./city.cjs"]=function(module,require){
'use strict';
// BX8 port, labour market and land market. Baseline units and demand equations follow BX7.
const {clamp:c,money:m}=require('./credit.cjs');
const R=Math.round;
function draw(seed,stream){
 let x=(seed+Math.imul(stream+1,0x9e3779b9))|0;
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296;
}
const band=u=>u<.1?-2:u<.3?-1:u<.7?0:u<.9?1:2;
function valuation(x){
 const productive=Math.max(0,12*x.cargo+4*Math.min(x.cap,x.cargo+22)+3*(x.profit-80)-3*Math.max(0,x.cap-x.cargo-22));
 return Math.max(0,x.bank+productive);
}
function job8(o,x,L,risk,a,u,scar,t,away,pulse=0){
 const outside=away&&!x.redeployed;
 const technical=x.redeployed;
 let odds=.57+(x.renew?.13:-.11)+c((x.jobs-980)/1250,-.14,.1);
 const out=o.track[9]==='out'&&!x.skill&&!outside;
 if(o.auto===0&&!x.skill)odds-=.16;
 if(x.skill)odds+=.15;
 if(o.union&&o.track[9]!=='out')odds+=.12;
 if(x.station==='待业')odds-=.13;
 if(out)odds-=.28;
 if(o.track[10]==='hire')odds+=.14;
 if(outside)odds=o.contract?.52:.74;
 if(o.coop&&o.track[9]==='local')odds=.94;
 if(technical)odds=.79+(x.jobs-1000)/1800+(x.renew?.035:-.09)-(x.station==='待业'?.11:0);
 if(B.v26&&!outside)odds+=c((.075-B.urban26.u)*.52,-.14,.035);
 if(!outside)odds+=c((x.spend-100)*.005+(x.cargo-88)*.0015,-.17,.045)
   -((L.cash<0||L.board)?.045:0)-(x.bank<0?.07:0)-Math.min(.075,x.scars*.025)-.055*t;
 odds=c(odds+(outside?0:pulse),technical?.26:.08,.94);
 let miss=(1-odds)*(technical?.28:out?.65:o.union||x.skill?.28:.48);
 const cut=Math.min(odds-.06,risk);odds-=cut;miss+=cut*.46;
 if(scar){const extra=c(odds-.08,0,.08);odds-=extra;miss+=extra/3}
 if(u<miss)return {pay:-1,secure:false,station:'待业'};
 if(u<1-odds)return {pay:1+Math.sign(a),secure:false,station:'按天接活'};
 const high=technical?(x.renew?6:5):outside?5:o.coop&&o.track[9]==='local'?6:!x.renew?4:
   o.track[9]==='out'?4:x.skill?6:5;
 return {pay:high+Math.sign(a),secure:true,station:technical?'机电检修':outside?'邻港外运':x.skill?'巡检':'码头理货'};
}
function city8(o,x,b,z,w,t,list,pain,exportDelta,finance,ai,stickyRent){
 const climate=m(c(.76*x.climate+w*4,-18,18));
 const strain=x.strain9??c(-x.fund/500,0,1),layoff=c((1000-x.jobs)/200,0,1);
 const wage=c(x.jobs/10-x.pop,-24,14);
 const purchasing=100+.72*wage-.98*(x.rent-3)*3+x.per*8+(B.v25?B.effect25:0)+(o.union?1:0)+(o.training?1:0)-strain*7+climate*.35
     -pain-3*t;
 let spend=m(c(.55*x.spend+.45*purchasing*x.pop/100,55,132));
 const move=c(.052*wage+.038*(spend-100)-strain*1.12-.18*(x.rent-3)+w*.22,-3.3,1.35);
 let pop=m(c(x.pop+move,65,112));
 if(B.v26){pop=m(B.urban26.pop/100);spend=m(c(.35*spend+.65*100*B.urban26.cons,52,155))}
 const land=m(c(.57*x.land+.43*(100+1.55*(pop-100)+.60*(spend-100)+.35*wage-9*t-1.6*list),48,142));
 const home=m(c(3*o.priceBase*(.55+.45*land/100)*(1-Math.min(.32,.021*list+.11*t)),18,96));
 const rent=stickyRent?o.rent:c(R(home/18),1,6);
 const world=Math.max(8,R(44+exportDelta+climate*1.35+(o.contract?13:-13)+(x.renew?32:-11)));
 const region=Math.max(5,R(24+.45*climate+.22*(spend-100)+(o.contract?5:0)+(x.renew?6:0)));
 const local=Math.max(4,R(20+.48*(spend-100)+.23*(pop-100)));
 const demand=world+region+local,cargo=Math.max(0,Math.min(x.cap-R((x.strain9||0)*11),demand));
 const service=R(.55*x.service+.45*c(2.4*(spend-100)+.92*(cargo-88)-strain*46-26*t,-145,72));
 const out=o.track[9]==='out', advantage=[32,15,0][o.auto]+(out?21:0)+R(72*ai);
 const funding=R(Math.max(0,-x.bank)*(.07+.05*t))+finance,idle=Math.max(0,x.cap-cargo-20);
 const profit=R(69+3.45*(cargo-88)+advantage-.78*(x.cap-100)-.62*idle-.16*(x.jobs-x.service-1000)-funding-(o.union&&!out?13:0)+2*z);
 const taxable=Math.max(0,profit),tax=R(taxable*(o.law===0?.1:.2));
 const oldLevy=o.law===1?R(taxable*c([.88,.55,.16][o.auto]+(out?.12:0)+ai*.46,0,1)*.35):0;
 const metro=B.v26?B.update26(B.y,{cargo,jobs:x.jobs,credit:t,auto:o.auto,out,profit,tax,law:o.law,ai,fund:x.fund,home,training:o.training||o.apprentice,climate,quality:92-65*strain}):null;
 if(metro)pop=metro.pop/100;
 const levy=B.v25?B.open25(B.y,o.auto,out,ai,profit,tax,o.law,oldLevy):oldLevy;
 const issued=!x.failed&&o.law===2?12+B.extraStake:0,preferred=R(Math.max(0,profit-tax)*issued/100);
 const publicPay=issued?R(preferred*x.publicShare/issued):0,earmark=m(publicPay/4);
 let per=m((levy+publicPay-earmark)/pop);
 if(B.modern){
   const pay=B.release(B.y,B.v25?B.bill25.release:levy,publicPay,x.publicShare,x.fund,x.bank,x.jobs,B.fams,ai,x.share);
   x.fund+=pay.fiscal;per=pay.per;
 }
 // A standing agreement buys shares below 6%. From the next year at or
 // above 6%, reserve a bonus before ordinary dividends. No second charge.
 let remaining=profit-tax-levy-preferred;
 if(B.v27){
  const pool=!x.failed&&B.staffPlan===2&&B.employees>=6&&x.bank>=250&&remaining>0?m(.06*remaining):0;
  B.pool27=pool;B.unit27=Math.floor((pool*100+1e-8)/B.members.length)/100;
  B.total27=0;B.lin27=0;remaining=m(remaining-pool);
 }
 const privatePay=R(Math.max(0,remaining)*.22);
 const ready=x.bank+remaining-privatePay;
 const capex=ready>180+100*t?R(Math.min(Math.max(0,remaining)*.26,Math.max(0,demand-x.cap+10)*4)*(1-t*(ready>700?.18:.65))):0;
 const added=Math.floor((capex+x.reinvest)/32);
 const budget=metro?metro.margin:R(tax+R(.32*cargo)-14+.85*(spend-100)+.35*(land-100)+.48*(pop-100)-R(Math.max(0,-x.fund)*.07)-(B.v25?0:12*layoff));
 if(o.bank9){x.orders9=demand;x.tax=tax;x.dues=R(.32*cargo);x.margin=budget+R(Math.max(0,-x.fund)*.07)}
 x.bank=ready-capex;x.fund+=budget;x.cap+=added;x.reinvest+=capex-added*32;
 x.jobs+=service-x.service;
 Object.assign(x,{service,home,climate,spend,land,pop,profit,cargo,per,rent});
 return {capex,earmark:B.modern?B.school:earmark,payout:privatePay/(100-issued),publicPay};
}
module.exports={draw,band,valuation,job8,city8};

};
F["./credit.cjs"]=function(module,require){
'use strict';
// BX8. Currency is 万. All assumptions below are scenario parameters, not estimated coefficients.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),money=x=>Math.round(x*100)/100;
const plans={
 A:{work:false,exit:0,voucher:0}, // continued collection
 B:{work:true,exit:0,voucher:0}, // no interest
 C:{work:true,exit:5,voucher:0}, // discharge
 D:{work:false,exit:0,voucher:5}, // rent support alone
 E:{work:true,exit:5,voucher:5}, // combined
};
function bank8(o){
 return {anchor:o.home,active:54,late:1,forced:0,def:0,credit:0,listed:0,pain:0,aid:0,relief:0,loss:0,
          lossSum:0,foreSum:0,aidSum:0,tightSum:0,priceSum:0,linLoss:0,companyLoss:0,netProvision:0};
}
// An index of 100 household equivalents. The two played households are never used as a
// multiplier for a default wave. 98 background families form a separate fractional cohort.
function pool8(b,x,p,ai,shock,priorJobs,uniform){
 const tight=b.credit;
 const jobGap=clamp((1000-x.jobs)/270,0,1.3),slump=clamp((100-x.spend)/28,0,1);
 const drop=clamp(1-x.home/b.anchor,0,.60);
 const stress=shock<.04?1:0;
 const hazard=clamp(.004+.028*jobGap+.022*slump+.052*drop+.012*ai+.025*tight+.08*stress+
    .045*clamp((priorJobs-x.jobs)/150,0,1)-.006*Math.min(1,x.per),.002,.20);
 const sold=b.late*clamp(.32+.20*drop+.08*jobGap+.08*tight-(p.work?.105:0),.12,.78);
 const cured=(b.late-sold)*(p.work?.70:.58),newLate=b.active*hazard;
 const newBuyers=Math.min(Math.max(0,55-b.active-b.late),Math.max(0,98-b.active-b.late)*.036*(1-.82*tight));
 b.late+=newLate-cured-sold;b.active+=newBuyers+cured-newLate;
 // The typical stressed loan is more leveraged than the average loan. Includes unsecured claims.
 const deficiency=sold*Math.max(0,.91*b.anchor-.9*x.home);
 b.anchor=.90*b.anchor+.10*x.home;
 // Background cohort uses an expected present loss at default, never a second write-off.
 const lgd=uniform?.60:p.exit?.74:p.work?.51:.59;
 b.loss=deficiency*lgd;
 b.forced=sold;
 const requests=(sold+.18*b.late+1.55*jobGap+.84*slump+.60*stress);
 // Fractions represent expected eligible rent-support years, expiring geometrically.
 b.relief=p.voucher?Math.min(98-b.active-b.late,.64*b.relief+requests):0;
 b.aid=b.relief*Math.min(2,x.rent);
 b.pain=clamp(.57*b.pain+.43*Math.max(0,.70*b.late+1.65*sold+.55*jobGap-(p.exit?.35:0)*sold-.48*b.relief),0,9);
}
// Credit and listings only affect the following year. Disabling feedback does not turn off
// fiscal costs, mortgage collection, individual job loss or relocation.
function closeBank8(b,L,Z,firmLoss,feedback,houseChannel){
 const fresh=b.loss+L.provision+Z.provision+firmLoss;
 b.lossSum+=fresh;b.companyLoss+=firmLoss;b.linLoss+=L.provision;
 b.aid+=L.help+Z.help;b.aidSum+=b.aid;
 b.forced+=L.sale+Z.sale;b.foreSum+=b.forced;
 b.credit=clamp(.64*b.credit+feedback*(fresh/180+.020*b.late),0,.94);
 b.listed=houseChannel?Math.min(9,.54*b.listed+b.forced):0;
 b.netProvision=fresh;
 if(b.active<0||b.late<0||b.active+b.late>98.00001)throw Error('background stock');
}
function family(cash,owner=false,principal=0,term=0){
 return {cash,owner,principal,cost:term,rate:0,reset:0,refi:0,claim:0,age:0,book:0,
  bad:0,badLast:0,discharged:0,written:0,relapses:0,firstSale:0,late:0,helpYears:0,everLost:0,
  board:false,lostYears:0,good:0,independent:true,secure:false,sale:0,paid:0,help:0,unmet:0,provision:0,interest:0};
}
function beginYear(f){f.help=0;f.sale=0;f.provision=0;f.interest=0;f.paid=0;f.unmet=0}
function limit(f,t,steady,y){
 if(f.claim>0||f.badLast&&y-f.badLast<4||f.board)return 0;
 return money((steady?5:3)*(1-.68*t));
}
// Accrual and impairment are separate. A bank can book a provision before legal discharge.
// Principal was lost once: when cash comes in, release the proportional expected loss.
function file(f,y,p){
 const due=money(-f.cash);if(due<=0)return;
 if(f.claim>0)throw Error('overdraft in workout');
 if(f.bad)f.relapses++;
 f.bad=f.bad||y;f.badLast=y;f.claim=due;f.age=0;f.cash=0;
 f.book=money(.55*due);f.provision+=f.book;
}
function liquidate(f,y,home,t){
 if(!f.owner)throw Error('sale without title');
 f.cash=money(f.cash+money(home*(.90-.04*t))-f.principal);
 f.owner=false;f.principal=0;f.rate=0;f.sale=1;f.firstSale=f.firstSale||y;f.reset=y;
}
function admission(f,y,home,t,p,priorPay,per,wants,secure){
 if(f.owner&&wants&&!f.refi&&f.cash<0&&f.principal>0&&y<=2048){
   const top=money(Math.min(-f.cash,Math.max(0,(.78-.13*t)*home-f.principal)));
   const total=money(f.principal+top),fee=money(.02*total),rate=.045+.026*t;
   const annual=B.loan?B.quote(total,rate,30):money(total*rate/(1-(1+rate)**-20));
   if(top>fee&&annual<f.cost&&secure&&priorPay+per>=annual){
     f.cash=money(f.cash+top-fee);f.refi=y;f.principal=total;f.rate=rate;f.cost=annual;if(B.loan)B.originate(f,y,30,rate);
   }
 }
 const cap=limit(f,t,secure,y);
 if(f.cash < -cap||f.cash<0&&f.late>=2&&priorPay+per<f.cost){
   const nowSelling=f.owner;if(nowSelling)liquidate(f,y,home,t);
   if(f.cash<0)file(f,y,p);
 }
}
// At the start of the year the family can return to a lease if it can pay moving costs.
function housing(f,y,rent,steady,forceRent){
 if(f.board&&steady&&f.cash>=rent){
   f.cash=money(f.cash-1);f.board=false;f.cost=rent;f.reset=y;
 }
 if(f.board)return 2;
 if(!f.owner){
  if(forceRent||f.sale||y-f.reset>=5){f.cost=rent;f.reset=y}
  return f.cost;
 }
 if(!f.principal)return 0;if(B.loan&&f.months>0)return B.service(f,y,false);
 const due=money(f.principal*(1+f.rate)),amt=f.rate?Math.min(f.cost,due):f.cost;
 f.principal=money(Math.max(0,f.rate?due-amt:f.principal-1));return amt;
}
function optional8(open,inc){
 return money(Math.min(Math.max(0,open+inc-3),.20*Math.max(0,inc)+.01*Math.max(0,open-3)));
}
// netPay is net of nonhousing essentials. Emergencies and fees are outflows, never earnings.
function settleFamily(f,y,p,t,home,rent,secure,netPay,cost,other,assets){
 const open=f.cash;let amt=money(netPay-cost+other);
 const overdraft=money(Math.max(0,-open)*(.06+.03*t));f.interest=overdraft;amt=money(amt-overdraft);
 const wasBoard=f.board;
 if(!f.owner&&!f.board&&f.helpYears<p.voucher&&cost>0){
   // Pay the landlord only when the current rent cannot be met. No repayment to creditors.
   const shortage=Math.max(0,-amt-Math.max(0,open));
   f.help=money(Math.min(shortage,cost,2.5));if(f.help)f.helpYears++;
   amt=money(amt+f.help);
 }
 if(f.claim>0){
   const owed=money(f.claim*(p.work?1:1.06));
   const ordinary=.70*Math.max(0,amt-f.help);
   // Upon discharge, excess cash above the protected 3-unit reserve must first be paid out.
   const sweep=p.exit&&f.age+1>=p.exit?Math.max(0,open+amt-f.help-3):0;
   f.paid=money(Math.min(owed,Math.max(ordinary,sweep)));
   const release=money(f.book*f.paid/owed);f.book=money(f.book-release);f.provision-=release;
   f.claim=money(owed-f.paid);amt=money(amt-f.paid);f.age++;
   if(f.claim>0&&p.exit&&f.age>=p.exit){
    f.written=money(f.written+f.claim);f.provision+=f.claim-f.book;f.book=0;f.claim=0;f.discharged=y;
   }
   if(!f.claim){f.provision-=f.book;f.book=0}
 }
 const line=limit(f,t,secure,y);
 f.cash=money(open+amt-optional8(open,amt));
 f.late=f.cash<0?f.late+1:0;
 // Liquidate an encumbered house first. Equity remaining after the sale is available.
 if(f.cash< -line||f.cash<0&&f.late>=2&&netPay<cost){
   const nowSelling=f.owner;if(nowSelling)liquidate(f,y,home,t);
   if(f.cash<0&&assets)assets(f);
   if(nowSelling&&f.cash<0)file(f,y,p);
   if(f.cash<0){
    // No new credit beyond the line. An unpaid consumption gap costs the household a lease.
    const short=money(Math.max(0,-line-f.cash));
    if(short){
      f.unmet=short;f.cash=money(f.cash+short);
      if(!nowSelling){f.board=true;f.everLost=f.everLost||y}
    }
    if(f.cash<0&&line>0)file(f,y,p);
   }
 }
 if(f.sale)f.cost=rent;
 f.independent=!wasBoard&&!f.board&&!f.sale;
 if(!f.independent)f.lostYears++;
 f.secure=secure;
 const flowOK=money(netPay-cost-overdraft)>=0;
 f.good=f.independent&&f.cash>=0&&!f.claim&&!f.help&&flowOK?f.good+1:0;
 if(f.cash < -line-.001||f.claim<0||f.principal<0||f.claim>0&&f.cash<0||!f.owner&&f.principal)throw Error('household ledger');
}
module.exports={clamp,money,plans,bank8,pool8,closeBank8,family,beginYear,limit,file,liquidate,admission,housing,settleFamily,optional8};

};
F["./model.cjs"]=function(module,require){
'use strict';
// BX8 offline economic kernel. Input is an immutable BX7 campaign closing balance.
// All financial and personal states below are created afresh for each counterfactual.
const {clamp:c,money:m,plans,bank8,pool8,closeBank8,family,beginYear,limit,file,liquidate,admission,housing,settleFamily,optional8}=require('./credit.cjs');
const {draw,band,valuation,job8,city8}=require('./city.cjs');
const R=Math.round;
const {newHomes,market8,stepHouseholds,outcomes}=require('./neighbors.cjs');
function simulate8(o,regime='E',seed=o.tail,opt={}){
 const p=plans[regime],feedback=opt.bank??1,prop=opt.price??1,demand=opt.demand??1;
 if(!p)throw Error('policy');
 const micro=!opt.oldPool;
 const startSeed=opt.initialSeed??parseInt(o.code.split('-')[1],36);
 const homes=micro?newHomes(o,startSeed,opt.detail):null;
 const b=bank8(o),L=family(o.cash,!!o.owned,o.mort,o.owned?o.fixedMortgage:o.fixedRent),
       Z=family(o.zhouDiv,false,0,3);
 L.late=o.cash<0?(o.prev40<0?2:1):0;L.secure=!!o.secure;L.reset=2035;
 Z.secure=true;Z.reset=2039;
 const x={jobs:o.jobs,cap:o.cap,fund:o.fund,bank:o.bank,share:o.share,skill:!!o.skill,station:o.station,
  renew:o.renew,home:o.home,pop:o.pop,spend:o.spend,land:o.land,cargo:o.cargo,service:o.service,climate:o.climate,profit:o.profit,per:o.per,
  publicShare:o.publicShare,rent:o.rent,reinvest:o.reinvest,scars:o.scars,redeployed:false,failed:0};
 let rollover=0;
 let town=o.bank9?{...o.bank9}:null;
 const bank=town?createBank9():null;
 if(town){
   Object.assign(L,o.lin9,{cash:o.cash});b.credit=town.credit;b.listed=town.listed;b.pain=town.pain;
 }
 const hist=opt.detail?[]:null;
 const nx=opt.legacy||!o.bank9?null:makeGeneration10(o,seed,homes,L,Z,opt,draw);
 const has=k=>!!o.promises&&o.promises.includes(k),patent=has('patent'),upgrade=has('upgrade'),voice=o.track[11]==='workers'||(B.live13&&B.employees>=4),jobsPact=has('stable');
 const away=o.track[5]==='route'&&!o.coop&&!o.exclusive,outsourced=o.track[9]==='out';
 const pledge=opt.pledge??o.creditPlan,offer=[0,30,120,30][pledge],safe=pledge===3;
 let ai=0,rival=0,stale=0,priorJobs=o.jobs,prevPay=o.pay;
 if(B.v23)B.tech23={office:.06,pace:1,jump:0};
 let offered=0,until=0,pledged=0,call=0,orders=0,distress=0,guaranteeFailure=0,publicStreak=0;
 let venture=0,liShare=0,merged=0,launch=0,equityBook=0,zhStart=0,zhBusiness=0,zhEver=0;
 // Distinguish a missing venture, a failed one and a sale to cover household debts.
 let currentYear=0,linClosed=0,linSold=0,linProceeds=0,shareSale=0,shareWipe=0;
 let linSaleBook=0,swapPrice=0,swapStake=0;
 const cfg=startup.cases[opt.vcase||(B.v16?(B.shopOnly?'shop':'full'):'base')];
 if(!cfg)throw Error('unknown scenario');
 const vs={share:LIN_OWNERSHIP,rounds:0,raised:0,last:0,reach:draw(seed,7300201),cfg,peak:0,capacity:0,pressure:0};
 const ent=B.v20?ent20:ent19;
 const biz=B.v19&&o.coop?(B.firm19=ent.init(B,o,opt)):null;
 const contract=o.plan111||null;
 let aidCount=contract?.claims||0,coverPaid=contract?.aid||0,planFees=contract?.fees||0;
 let unstable=+!o.secure,scar=0,broken=0,night=0,cert=0,shift=0,cross=contract?.years||0,external=0,reserve=0;
 let shen=o.s0,fixed=m(shen/2),school=[0,0,0],child=[false,false,false];
 // Record the existing education expense and yearly work outcomes only for the letter.
 const education=opt.detail?[]:null;
 let sales=0,invest=0,totalJobs=0,totalCargo=0,totalSpend=0,unhoused=0,liOnce=0,zOnce=0,linLast=false,zLast=false,
     schoolFund=0,linAssets=0,zAssets=0,city=0,legacyGold=0,lateGold=0,stable=false,hit=0;
 const earn=v=>m(.02*Math.max(0,v-3));
 function firmValue(){return valuation(x)+equityBook}
 // Liquidate transferable stock at a discount before filing personal insolvency.
 function sellLin(f){
   const book=firmValue()*liShare/100;
   if(liShare>0){
     shareSale=currentYear;linSaleBook=m(book);linProceeds=linExitValue(book,true,B.v15);
     f.cash=m(f.cash+linProceeds);liShare=0;
   }
   if(f.cash<0&&venture>0&&!merged){
     linSold=currentYear;
     const stake=linPrivateEquity(venture,merged,B.v15,vs.share),sale=linExitValue(stake,false,B.v15);
     linSaleBook=m(stake);linProceeds=m(sale);f.cash=m(f.cash+sale);venture=0;if(biz){biz.active=false;biz.sold=currentYear;B.shop=false}
   }
 }
 function sellZ(f){
   if(B.live13&&B.outside&&f.cash<0){
     const sold=Math.min(B.outside,(-f.cash+1)/.92);B.outside=m(B.outside-sold);f.cash=m(f.cash+.92*sold)
   }
   const price=firmValue()*.8/100;
   if(price<=0)x.share=0;
   if(price>0&&x.share>0){const n=Math.min(x.share,Math.ceil(-f.cash/price));f.cash=m(f.cash+n*price);x.share-=n}
   if(f.cash<0&&zhBusiness){f.cash=m(f.cash+zhBusiness*.65);zhBusiness=0}
 }
 const duration18=(B.end18||2058)-2038;

 const terms=opt.terms28?CouncilRule.start(o,homes,seed,draw,opt.terms28,B.path26.at(-1)):null;
 if(terms)B.terms28=terms.slate;for(let i=0;i<duration18;i++){
  // Optional replay from one accepted night-school application, leaving the ordinary run untouched.
  if(opt.replay && i+2039===opt.replay.year+1)seed=opt.replay.future;
  currentYear=2039+i;
  const y=2039+i,n=i+12,roll=k=>draw(seed,3000+40*k+n),a=band(roll(0)),w=band(roll(1));
  const accident=roll(12)<.02?7:roll(12)<.075?3:0,t=b.credit,listing=prop*b.listed;
  if(town){
    x.strain9=bank.hardship(town.quality);
    x.foreign9=town.foreign;
    x.control9=town.stage;
  }
  const startJobs=x.jobs;let oldS=shen-fixed;
  if(terms)B.policy28=terms.open(y,x,town,B.path26.at(-1));
  if(B.live13){
    x.fund=m(x.fund+B.reserveYear(y));
    B.investYear(y);
    if(y===2052){L.cash=m(L.cash+B.college);B.college=0}
  }
  beginYear(L);beginYear(Z);
  if(L.cash<0&&(L.cash< -limit(L,t,L.secure,y)||L.late>=2)&&(liShare>0||venture&&!merged))sellLin(L);
  admission(L,y,x.home,t,p,prevPay,x.per,!o.v111&&!!(o.workerPlan&2),L.secure);
  if(Z.cash< -limit(Z,t,Z.secure,y)||Z.cash<0&&Z.late>=2)sellZ(Z);
  admission(Z,y,x.home,t,p,3,x.per,false,Z.secure);
  if(B.v26){B.migrate26(y,L,x,o,contract,biz,unstable,rival);if(B.move26.change){cross=0;scar=0;unstable=0;x.redeployed=false}}
  const elsewhere=B.v26&&B.move26.away;
  const cost=housing(L,y,elsewhere?c(x.rent+1,2,5):x.rent,L.secure,false);
  const zcost=housing(Z,y,x.failed?x.rent:3,Z.secure,false);
  if(B.v23&&!TRIAL_CFG.zero)path23.step(B.tech23,y,opt,b=>draw(seed,b));
  else if(B.v23){B.tech23.jump=0;B.tech23.office=0}
  const oldAI=ai,intensity=((B.v16?B.employees>=4:voice)?.8:1)*[1.15,1,.8][o.auto]*(outsourced?1.12:1)*(x.bank<150?.56:1);
  const delta=TRIAL_CFG.zero?0:Math.min(.92-ai,(B.v23?B.tech23.pace:1)*B.speed*intensity*(.006+(roll(9)<.24?.074:0))*(1-ai*.64)*(1-t*(x.bank<300?.70:.20)));
  ai+=delta;
  const loss=R(430*ai)-R(430*oldAI),coef=o.training||o.apprentice?170:85,gain=R(coef*ai)-R(coef*oldAI);
  const tech=x.skill||x.redeployed,contractor=biz?biz.active&&biz.term>=y:o.coop&&o.track[9]==='local';
  const exposure=tech?.14+.24*stale:contractor?.25:away?.42:.54;
  const risk=c((jobsPact?.84:1)*exposure*ai+delta*(tech?.52:1.2),0,.55);
  const aiCost=R(500*delta);x.jobs+=gain-loss;x.bank-=aiCost;
  if(tech)stale=Math.min(1,stale+delta*1.6);
  rival=TRIAL_CFG.zero?rival:Math.min(.96,rival+(B.v23?B.tech23.pace:1)*B.rival*(1-rival*.64)*(.006+(roll(27)<.24?.074:0))*1.42);
  const lead=rival-ai-(upgrade?.13:0)+.14+[-.09,0,.09][o.auto],contested=R(c(36*lead,-22,22));
  // Existing port guarantee. A loan is not free revenue. Credit tightening raises certification hurdles.
  const collateral=R((.18-.065*t)*Math.max(0,valuation(x)-x.bank));
  if(!x.failed&&!offered&&x.bank<0&&x.bank+collateral>=0){
    offered=y;
    const size=safe?(Z.cash>=38?30:0):offer;
    if(size){
      pledged=size;until=y+4;x.bank-=size===120?31:9;
      if(roll(23)<c(.74+.045*band(roll(24))-.24*lead-.16*t,.38,.91))orders=size===120?32:14;
    }
  }
  const active=!x.failed&&pledged>0&&y<until,attached=active?pledged:0;
  const finance=active?(pledged===120?6:3)-Math.min(R(Math.max(0,-x.bank)*.07),R(Math.min(Math.max(0,-x.bank),3*pledged)*.04)):0;
  // Lin can only launch an export venture via the original cooperative and a skill certificate.
  if(biz){
    ent.year(biz,{B,y,o,L,x,ai,rival,t,lead,patent,roll});
    launch=biz.launch;venture=biz.active?biz.value:0;linClosed=launch?biz.closed:0;
    B.shop=biz.active&&!launch;B.shopClosed=!launch?biz.closed:0;B.shopNet=biz.returns;
    Object.assign(vs,{share:biz.share,rounds:biz.rounds,raised:biz.raised,peak:biz.peak,capacity:biz.cap,pressure:biz.comp});
    x.fund=m(x.fund+biz.tax);
  }else{
  if(!cfg.off&&o.coop&&(!B.v16||B.shop)&&!launch&&y<=2049&&L.cash>=(B.risk18?6:5)&&!L.claim&&x.skill&&L.secure&&roll(10)<(patent?.68:contractor?.46:.19)*(1-.5*t)*(B.risk18?Math.max(.35,Math.min(.92,.39+.36*x.cargo/145-.17*rival)):1)){
     launch=y;venture=patent?8:5;
  }
  if(launch&&!merged&&venture>0){
    const exit=roll(11),quality=(contractor?.085:0)+(L.secure?.05:0)+(x.renew?.025:0);
    if(cfg.market){
       venture=startup.grow(vs,{v:venture,x,t,ai,rival,lead,contractor,patent,quality,roll,year:y});
       if(!venture)linClosed=y;
    }else if(exit<.065+.02*t){linClosed=y;venture=0}
    else if(exit<.24+quality+.13*ai)venture=m(venture*(1.9+roll(13)*1.1));
    else venture=m(venture*(.74+.44*roll(13)));
    vs.peak=Math.max(vs.peak,venture);
  }
  }
  if(launch&&!merged&&venture>0){
    const firm=valuation(x),ord=100-(o.law===2?12+B.extraStake:0);
    if(firm>0&&!x.failed&&x.bank>=250&&x.profit>0&&x.renew&&venture>=500&&roll(14)<.32){
      equityBook=m(Math.min(venture,firm*.90));const pct=ord*equityBook/(firm+equityBook);
      swapPrice=equityBook;swapStake=liShare=vs.share*pct;x.share*=1-pct/ord;if(B.live13){const before=B.employees;B.employees*=1-pct/ord;if(B.v16)staff16.record(B,y,'swap',before,B.employees)}merged=y;
    }
  }
  if(biz&&merged===y){biz.merged=y;biz.active=false;biz.exit=m(swapPrice*biz.share)}
  equityBook=m(equityBook*.95);
  if(y%5===3){
   const target=165+R((y-2038)/5)*2,win=x.cap>=target;
   if(win!==x.renew){x.renew=win;x.jobs+=win?60:-60}
  }
  publicStreak=x.fund< -200?publicStreak+1:0;
  if(!town&&publicStreak>=2&&x.publicShare>8){
    const sold=R(valuation(x)*.008);if(sold>0){x.fund+=sold;x.publicShare--;publicStreak=0}
  }
  let grant=0,aid=0,tuition=0,studying=false,exam=false;
  if(!elsewhere&&!biz?.full&&!x.redeployed&&!cert&&!x.skill&&night<3&&(unstable>=1||outsourced&&!away||L.cash<3)&&y<=(B.end18||2058)-2){
   const seat=c(.23-.18*(x.strain9||0)+(o.training?.25:0)+(o.union?.09:0)+(reserve>=3?.2:0)+(x.fund<0?-.12:.05)+Math.min(.18,.04*unstable),.09,.92);
   if(roll(3)<seat){
     const support=o.training?(x.fund>=0?3:1):x.fund>=300?1:0,sub=Math.min(reserve,4-support),fee=m(4-support-sub);
     if(!fee||L.cash>=fee+1){
       studying=true;grant=sub;aid=support;tuition=fee;night++;
       exam=roll(4)<c(.69+(o.training?.12:0)+(o.union?.05:0)-(L.cash<0||L.board?.12:0),.38,.93);
       if(exam)cert=y;
     }
   }
  }
  if(!elsewhere&&!biz?.full&&!x.redeployed&&!studying&&(cert||x.skill)&&(cert||unstable>=1||L.cash<3)&&
   roll(5)<c(.32+(x.renew?.12:-.09)+(x.jobs-1000)/1100+(o.track[9]==='in'?.1:0)+(x.bank<0?-.13:0)-.12*t,.1,.9)){
    x.skill=true;x.redeployed=true;stale=0;
  }
  const pulse=micro?market8(roll,x,delta):0;
  const job=job8(biz?{...o,coop:false}:o,x,L,risk,a,roll(2),scar,t,away,pulse);
  if(!elsewhere&&!biz?.full&&(o.v111?contract?.id==='cross':o.workerPlan&1)&&x.skill&&!studying){
    if(!cross&&(unstable>=1||L.cash<0||L.board||outsourced)&&roll(20)<c(.23+(o.coop?.09:0)+(o.union?.05:0)+(o.training?.04:0)+.025*Math.min(unstable,4)-.12*rival,.06,.55))cross=4;
    if(cross>0){cross--;
      if(o.v111)planFees=m(planFees+contract.fare);
      if(roll(21)<.91-.17*rival){external++;job.pay=m((o.v111?6-contract.fare:5.2)+Math.sign(band(roll(22))));job.secure=true;job.station='外地检修';broken=scar=0}
      else{job.secure=false;job.pay=m(1+Math.sign(band(roll(22)))-(o.v111?contract.fare:0));job.station='外地零工'}
    }
  }
  if(B.v26)B.work26(y,job,studying,biz?.full,away&&!x.redeployed,x,rival);
  if(x.redeployed&&job.secure&&!shift)shift=y;
  if(studying){job.pay=Math.min(1,job.pay);job.secure=false;job.station=exam?'夜校结业':'夜校在读'}
  if(exam){broken=scar=stale=0}
  else if(!studying){if(job.secure){if(scar){job.pay--;scar--}broken=0}else if(++broken>=2)scar=2}
  if(biz)ent.job(biz,job,y,studying);
  unstable=job.secure?0:unstable+1;x.station=job.station;
  
  B.y=y;B.fams=[{cash:oldS},L,Z,...homes.map(h=>h.f)];
  if(B.kind==='personal'&&!x.failed){B.trade(B.fams,y,valuation(x));shen+=B.fams[0].cash-oldS;oldS=B.fams[0].cash}
  const op=city8(o,x,b,a,w,t,listing,demand*b.pain,(active?orders:0)-contested+B.demand(y)+(B.policy28?.outreach||0)+(B.policy28?.linked||0)+(B.policy28?.orders||0),finance,ai,opt.stickyRent);
  invest+=op.capex+aiCost;
  if(B.v16)staff16.annual(B,x,Z,firmValue(),y,roll(58),o.union);
  if(B.live13)B.payWorkers(op.payout,true);
  if(B.v27&&B.unit27&&job.secure&&!studying&&!biz?.full&&!elsewhere&&!/外地|跨港|邻港/.test(job.station)){
   B.lin27=B.total27=B.unit27;job.pay=m(job.pay+B.lin27);
  }
  const grossL=m(op.payout*liShare),grossZ=m(op.payout*x.share);
  const linDiv=nx?nx.distribute(1,grossL):grossL,zDiv=nx?nx.distribute(2,grossZ):grossZ;
  const recovery=R((.18-.065*t)*Math.max(0,valuation(x)-x.bank));
  distress=x.bank<0?distress+1:0;
  const gap=Math.max(0,-x.bank-recovery),room=pledged&&y>=until?0:attached;
  let firmLoss=biz?biz.writeoff:0,bail=0;
  const forbear=!!(town&&!rollover&&!town.foreign&&town.cap>42&&!x.failed&&distress>=2&&gap>room&&
      (gap-room)*.62>town.cap*.27&&x.cargo>65&&x.profit> -75);
  if(forbear)rollover=y;
  if(!forbear&&!x.failed&&distress>=2&&gap>room){
    x.failed=y;bail=attached?Math.min(attached,gap):0;call=bail;firmLoss+=gap-bail;
    if(B.modern)B.wipe();if(liShare>0)shareWipe=y;if(B.v16)staff16.record(B,y,'wipe',B.employees,0);if(B.live13)B.employees=0;x.share=0;liShare=0;equityBook=0;x.bank=0;x.jobs-=100;x.publicShare=0;
  }
  // The local lender cannot extend unlimited new overdrafts to an insolvent operator.
  // Liquidate idle equipment first. A successor's outside owners cover the residual.
  let disposal=0,sponsor=0;
  if(town&&x.failed&&x.bank<0){
    disposal=Math.max(0,Math.min(x.cap-Math.max(65,x.cargo),Math.ceil(-x.bank/3),24));
    x.cap-=disposal;x.jobs-=Math.min(35,Math.max(0,x.jobs-490),disposal*2);
    x.bank+=disposal*3;sponsor=Math.max(0,-x.bank);x.bank+=sponsor;
    if(x.renew&&x.cap<165)x.renew=false;
  }
  if(!micro)pool8(b,x,p,ai,roll(31),priorJobs,!!opt.uniform);priorJobs=startJobs;
  // Original households' non-housing essentials are already removed from net wages.
  let protection=0;
  if(!elsewhere&&contract?.id==='pool'&&y<=2042){
    planFees=m(planFees+.6);protection=-.6;
    if(!job.secure&&aidCount<3){aidCount++;coverPaid=m(coverPaid+2.4);protection+=2.4}
  }
  const shopProfit=B.live13&&!biz?B.shopYear(y,o,x,L,job,launch,merged):0;
  const riskFlow=B.v18&&!biz?gen18.business(B,{y,o,L,x,t,ai,rival,vs,launch,venture,merged,linClosed,swapPrice,shopProfit,contractor}):0;
  const liability18=biz?biz.bill:B.risk18&&linClosed===y?B.biz18.called:0;
  if(liability18){
   L.cash=m(L.cash-liability18);
   if(L.cash<0&&L.owner){liquidate(L,y,x.home,t);L.cost=x.rent}
   if(L.cash<0){
    if(L.claim>0){const add=-L.cash;L.cash=0;L.claim=m(L.claim+add);L.book=m(L.book+m(.55*add));L.provision+=m(.55*add);L.age=0;L.badLast=y}
    else file(L,y,p)
   }
  }
  const linOther=m((biz?biz.dividend:shopProfit+riskFlow+liability18)+protection+earn(L.cash)-(elsewhere?0:x.strain9||0)*(x.skill?.45:1.15)-tuition-accident-(!biz&&launch===y?2:0)+linDiv);
  settleFamily(L,y,elsewhere?{...p,voucher:0}:x.control9===2?{...p,voucher:Math.min(2,p.voucher)}:p,t,x.home,x.rent,job.secure,job.pay+(B.modern?B.rec[1]:x.per)+(B.v25?B.insure25(1,job.pay,job.secure,studying||biz?.full?1:0,cost):0),cost,linOther,sellLin);
  prevPay=job.pay;x.scars=c(x.scars+(L.cash<0||L.board||L.help>0?1:-1),0,4);
  // A called personal guarantee is an enforceable debt, never truncated by a retail credit limit.
  // Earnings for the owner before corporate failure are the BX7 balanced 6 - 3 - 3 plus dividends.
  let zpay=3,zSecure=true,zProfit=0,zCost=0;
  if(x.failed&&y>x.failed){
    const offerChance=c((opt.noNetwork?.52:.72)+.12*(Z.secure?1:0)+.00035*(x.jobs-1000)-.10*t-(Z.board?.10:0),.35,.93);
    zSecure=roll(32)<offerChance;zpay=zSecure?(opt.noNetwork?4:5)+Math.sign(band(roll(33))):1+Math.sign(band(roll(33)));
    if(!zhStart&&Z.cash>=12&&!Z.claim&&zSecure&&roll(34)<(opt.noNetwork?.12:.24)*(1-.65*t)){
      zhStart=y;zCost=8;zhBusiness=8;
    }
    if(zhBusiness>0){
      const u=roll(35);
      zhBusiness=u<.06+.05*t?0:m(Math.min(1500,zhBusiness*(u<.37?1.65:1.025)));
      zProfit=m(.08*zhBusiness);
      if(zhBusiness>=100)zhEver=1;
    }
  }
  // Realise guarantee against liquid funds and declared current dividend before new living bills.
  if(B.live13&&B.outside&&Z.cash+zDiv<bail){
    const sell=Math.min(B.outside,Math.max(0,(bail-Z.cash-zDiv)/.92));
    Z.cash=m(Z.cash+.92*sell);B.outside=m(B.outside-sell)
  }
  const zReturn=earn(Z.cash);
  Z.cash=m(Z.cash+zDiv+zReturn-bail);
  if(bail&&Z.cash<0){
    if(Z.claim>0){const add=-Z.cash;Z.cash=0;Z.claim=m(Z.claim+add);Z.book=m(Z.book+m(.55*add));Z.provision+=m(.55*add);Z.age=0;Z.badLast=y}
    else file(Z,y,p);
    guaranteeFailure=1;
  }
  settleFamily(Z,y,p,t,x.home,x.rent,zSecure,zpay+(B.modern?B.rec[2]:x.per)+(B.v25?B.insure25(2,zpay,zSecure,0,zcost):0),zcost,m(zProfit-zCost-accident),sellZ);
  reserve=m(reserve-grant+op.earmark);
  const shenLabor=(o.active&&y<=2042?2:1)+(x.fund<0?-1:0)+Math.sign(a)-(y>2042&&roll(15)<ai*.42?2:0);
  const sf=m(shenLabor+(B.v25?B.insure25(0,shenLabor,shenLabor>=0,0,0):0)+earn(oldS)-accident+(B.modern?B.rec[0]:x.per)-.06*Math.max(0,-oldS));shen=m(shen+sf-optional8(oldS,sf));
  if(!nx&&y===2052){
   const amounts=[m(shen-fixed),L.cash,Z.cash];
   for(let j=0;j<3;j++){
    const assist=j===1&&amounts[j]<7?(x.fund>100?2:x.fund>=0?1:0):0;
    const subsidy=j===1&&amounts[j]<7?Math.min(reserve,4-assist):0;
    const fee=m(4-assist-subsidy);
    if(education)education.push({available:amounts[j],fee,assist,subsidy});
    if(!fee||amounts[j]>=fee+1){
     school[j]=1;reserve=m(reserve-subsidy);aid+=assist;
     if(j===0)shen=m(shen-fee);if(j===1)L.cash=m(L.cash-fee);if(j===2)Z.cash=m(Z.cash-fee);
    }
   }
  }
  const other=m(Math.min(reserve,1+Math.min(3,Math.max(0,1000-x.jobs)/60)));
  const district=micro?stepHouseholds(homes,o,x,b,p,seed,i,ai,rival,delta,pulse,other,!!opt.detail,opt.replay):null;
  // Unoccupied local posts earn no bonus. Restore unclaimed allocations and rounding to cash.
  if(B.v27&&B.pool27){
   if(B.total27>B.pool27)throw Error('staff budget');
   x.bank=m(x.bank+B.pool27-B.total27);
  }
  const used=micro?district.grant:other;
  reserve=m(reserve-used);x.jobs+=Math.floor(used/2);if(micro)aid+=district.publicTuition;
  // Matched insulation test: same private trajectory at the point of loss. An outside facility
  // takes only Lin's provisions and absorbs forced supply. Rent aid, wages and market shocks remain.
  if(B.modern&&y<2052){
   B.familyYear(1,L,y,job.station,job.pay);B.familyYear(2,Z,y,'',zpay);
   B.familyYear(0,{cash:shen-fixed,secure:shenLabor>0},y,'',shenLabor);
   for(let j=0;j<homes.length;j++)B.familyYear(3+j,homes[j].f,y,homes[j].foreign?'外地':'',homes[j].pay);
  }
  if(nx){
   const rec=nx.close({y,x,t,ai,L,Z,shen,fixed,reserve,op,shift,job,liShare,zhBusiness,merged,venture,linRatio:vs.share,firmValue:firmValue(),pledge:active?attached:0});
   shen=rec.shen;reserve=rec.reserve;aid=m(aid+rec.publicCost);
  }
  if(nx&&B.v22)shen=nx.endYear({y,x,t,ai,L,Z,op,shift,job,liShare,firmValue:firmValue(),shen,fixed,zhBusiness,merged,venture,linRatio:vs.share,homes,school,child,pledge:active?attached:0});
  closeBank8(b,opt.isolate?{provision:0,help:L.help,sale:0}:L,Z,firmLoss,feedback,prop);
  if(B.v25){const ledger=B.close25(x,x.per);x.margin=m(x.margin-ledger.net);ledger.invest=op.capex+aiCost}
  x.fund=m(x.fund-aid-b.aid);schoolFund+=aid;
  if(town){
    const sheet=bank.book();
    for(const h of homes||[]){bank.add(sheet,h.f);sheet.cases+=+(h.f.badLast===y)}
    bank.add(sheet,L);bank.add(sheet,Z);
    sheet.disposal=disposal;sheet.sponsor=sponsor;sheet.forbear=forbear;sheet.firmLoss=firmLoss;sheet.aid=b.aid+aid;
    x.value=valuation(x);
    town=bank.close(town,x,sheet,y,band(roll(36)));
    b.credit=m(c(town.credit+(town.foreign?.065:0),.02,.94));b.pain=town.pain;b.listed=town.listed;
  }
  if(!nx&&y>=2055)for(let j=0;j<3;j++){
    const access=j===0?(o.active?.12:.045):j===1?(shift&&shift<y?.1:o.coop?.05:0):x.share>50&&x.bank>0?.27:.1;
    const accessCost=(x.strain9||0)*[.09,.21,.03][j]+(j===1&&L.board||j===2&&Z.board)?.09:0;
    const prob=c((school[j]?.56:.26)+access+c((x.jobs-1000)/1500+(x.spend-100)/300,-.22,.14)+(child[j]?.15:0)-ai*(school[j]?.12:.33)-accessCost,.08,.97);
    child[j]=roll(6+j)<prob;
  }
  if(nx&&!B.v22)nx.endYear({y,x,t,ai,L,Z,op,shift,job,liShare,firmValue:firmValue(),shen,fixed,zhBusiness,merged,venture,linRatio:vs.share,homes,school,child});
  if(biz)ent.finish(biz,L,y,job);
  if(B.live13)B.record(y,L,x,job,homes,launch,venture,merged,liShare);
  b.tightSum+=t;b.priceSum+=x.home;totalJobs+=x.jobs;totalSpend+=x.spend;totalCargo+=x.cargo;
  liOnce||=+(L.bad&&L.good>=3&&L.cash>=3&&L.secure);zOnce||=+(Z.bad&&Z.good>=3&&Z.cash>=3&&Z.secure);
  if(B.v25)B.bill25.final=x.fund;
  if(B.v26){const a=B.path26.at(-1);a.fund=x.fund;a.portJobs=x.jobs;a.cargo=x.cargo;a.quality=town.quality;a.linBad=!!L.bad;a.station=job.station}
  if(terms){
   const q=B.policy28;
   x.cap+=q.slots;
   terms.finish(q,B.path26.at(-1),x,town,L,Z);
  }
  if(opt.detail)hist.push({y,shen,...(B.v25?{support25:B.bill25}:{}),...(B.v23?{officeAI:B.tech23.office}:{}),emp:B.employees,company:venture,founder:vs.share,rounds:vs.rounds,raised:vs.raised,capacity:vs.capacity,pressure:vs.pressure,linPrivate:linPrivateEquity(venture,merged,B.v15,vs.share),childYear:y>=2055?child.slice():null,...(town?{town,cap:x.cap,demand:x.orders9,cargo:x.cargo,pop:x.pop,spend:x.spend,ai,accident,publicStake:x.publicShare,dividend:x.per}:{}),district,pulse,linPay:job.pay,linSecure:job.secure,linBoard:L.board,linOwner:L.owner,linOwedTerm:L.claim>0,linNet:m(L.cash-L.claim+(L.owner?x.home-L.principal:0)+liShare*firmValue()/100+linPrivateEquity(venture,merged,B.v15,vs.share)),linBack:!!(L.bad&&L.good>=3&&job.secure&&L.cash>=3),zBackNow:!!(Z.bad&&Z.good>=3&&Z.secure&&Z.cash>=3),zNet:m(Z.cash-Z.claim+x.share*firmValue()/100+zhBusiness),zBoard:Z.board,home:x.home,rent:x.rent,jobs:x.jobs,fund:x.fund,credit:m(t*100),forced:m(b.forced),loss:m(b.netProvision),
    invest:op.capex+aiCost,firmCash:x.bank,station:job.station,linCash:L.cash,linOwed:L.claim,mortgage:L.principal,sale:L.sale,lease:L.independent,
    help:L.help,linDefault:L.bad,linWrite:L.written,zCash:Z.cash,zOwed:Z.claim,zDefault:Z.bad,zWrite:Z.written,call:bail,
    linStake:m(liShare),zStake:m(x.share),zhBusiness,linGood:L.good,zGood:Z.good,zSecure:Z.secure,firmFailure:x.failed,school:school.slice()});
 }
 const firm=firmValue(),equity=m(liShare*firm/100+B.title(1,firm));
 // A swap replaces the old stock, even if the new shares were subsequently sold or wiped out.
 const linStock=merged?m(liShare*firm/100):m(linPrivateEquity(venture,merged,B.v15,vs.share));
 const linExit=merged?linExitValue(liShare*firm/100,true,B.v15):m(linExitValue(linStock,false,B.v15));
 linAssets=m(L.cash-L.claim+(L.owner?x.home-L.principal:0)+equity+linPrivateEquity(venture,merged,B.v15,vs.share));
 zAssets=m(Z.cash-Z.claim+x.share*firm/100+zhBusiness+(B.outside||0)+B.title(2,firm));
 const major=B.v16?isMajor16(liShare,linStock):liShare>=10&&equity>=100;
 const drop=x.share===0&&zhBusiness===0&&zAssets<x.home;
 linLast=L.cash>=3&&L.secure&&L.good>=3;
 zLast=Z.cash>=3&&Z.secure&&Z.good>=3;
 stable=L.cash>=3&&L.secure&&L.good>=1&&linAssets>=0;
 city=!town?.stage&&x.cargo>88&&x.jobs>=1000&&x.fund>=0;
 lateGold=city&&stable&&shen>=o.before[0]-B.title(0,firm)&&linAssets>=o.before[1]&&zAssets>=o.before[2];
 const broad61=!!(lateGold&&linLast&&L.owner&&zLast&&x.bank>=600&&!x.failed);
 const repeat111=!!(lateGold&&linLast&&L.owner&&zLast&&x.share>50&&x.bank>=600&&!x.failed);
 if(o.v111)lateGold=repeat111;
 legacyGold=lateGold&&!!o.win;
 if(!Number.isFinite(zAssets+linAssets+x.fund+x.bank+b.credit+reserve)||reserve<0||x.share+liShare+x.publicShare>100.01||L.written&&(!L.bad||!p.exit)||Z.written&&(!Z.bad||!p.exit))throw Error('asset invariant');
 const youth=nx?nx.finish():null;
 return {end12:{launch,venture,merged,liShare,linClosed,linSold,linProceeds,shareSale,shareWipe,
   linStock,linExit,linSaleBook,swapPrice,swapStake,linPct:100*vs.share,rounds:vs.rounds,raised:vs.raised,peak:vs.peak,capacity:vs.capacity,pressure:vs.pressure,privateRecovery:100*PRIVATE_RECOVERY,portRecovery:100*PORT_RECOVERY,
   linOwner:L.owner,linGood:L.good,linSecure:L.secure,linBoard:L.board,zhGood:Z.good,profit61:x.profit,spend:x.spend,firm:firmValue(),port:x.cargo,jobs:x.jobs,ai,rival,bank:x.bank,profit:x.profit,fund:x.fund,share:x.share,public:x.publicShare,home:x.home,rent:x.rent},youth,shen,child,school,education,...(town?{town,rollover,municipal:+!!town.defaulted,receivership:+(town.stage===2),bankFail:+!!town.failed,restored:+(!!town.defaulted&&!town.stage)}:{}),district:micro?outcomes(homes,L.bad,opt.detail):null,lb:+!!L.bad,lr:+(!!L.bad&&linLast),zb:+!!Z.bad,zr:+(!!Z.bad&&zLast),major:+major,drop:+drop,
   lfree:+!!L.discharged,zfree:+!!Z.discharged,lsale:+!!L.firstSale,levict:+!!L.everLost,firm:+!!x.failed,
   guaranteed:+!!pledged,call:+!!call,guaranteeFailure,zrestart:+(zhBusiness>=100),linStable:+stable,lin3:+linLast,healthy:+city,
   broad61:+broad61,repeat111:+repeat111,planFees,coverPaid,refiYear:L.refi,extYears:external,
   joint:+legacyGold,late:+lateGold,joint3:+(lateGold&&linLast&&zLast),losesControl:+(x.share<=50),
   below:+(linAssets<0),zhBelow:+(zAssets<0),linChild:+child[1],zChild:+child[2],linCash:L.cash,linOwed:L.claim,linValue:linAssets,zValue:zAssets,
   fore:b.foreSum,loss:b.lossSum,aid:b.aidSum,credit:b.tightSum*100/duration18,home:b.priceSum/duration18,invest,jobs:totalJobs/duration18,spend:totalSpend/duration18,
   cargo:totalCargo/duration18,fund:x.fund,linAid:L.helpYears,linLost:L.lostYears,linW:L.written,zW:Z.written,cert:+!!cert,port:+!!external,
   lbMajor:+(L.bad&&major),zbRestart:+(Z.bad&&zhBusiness>=100),lRecur:+!!L.relapses,zRecur:+!!Z.relapses,lyear:L.bad,zyear:Z.bad,lBack:liOnce,zBack:zOnce,hist};
}
module.exports={simulate8};

};
F["./neighbors.cjs"]=function(module,require){
'use strict';
// BX8.1. Households 01..98 have independent random addresses, shared business cycles and a shared bank.
const {draw,band}=require('./city.cjs');
const {money:m,clamp:c,family,admission,beginYear,housing,settleFamily}=require('./credit.cjs');
const N=98,groups=[18,30,34,16],who=j=>j<18?0:j<48?1:j<82?2:3;
const sgn=Math.sign, logistic=v=>v< -12?0:v>12?1:1/(1+Math.exp(-v));
const outlay=[0,.15,.45,.95],wage=[4.05,4.75,5.75,8.35],base=[2,5,11,30],span=[9,14,20,50];
const sectors=['码头','货运','商铺','文职'],levels=['低收入','中下层','中间层','较富裕'];

const skillP=[.17,.37,.53,.74];
function newHomes(o,seed,detail){
 if(o.citizens)return o.citizens.map(h=>{
  const own=!h.renting,skill=h.skill,potential=h.wage+(skill?.8:0),cash=h.cash;
  const f=family(cash,own,own?m(o.q37-o.down37-4):0,own?o.fixedMortgage:o.fixedRent);
  f.secure=h.steady;f.late=h.late;f.reset=2035;if(h.f)Object.assign(f,h.f,{cash:h.cash});
  const meta=detail?{id:h.id,g:h.g,sector:h.sector,skill,amount:h.start,own,bridge:own?h.bridge:0,cash,principal:f.principal,
   style:h.caution>.7?'谨慎留钱':h.local>.68?'偏爱本地':h.ambition>.55?'愿意学门技术':'看重眼前收入',years:[]}:null;
  return {f,s:h.s,g:h.g,sector:h.sector,port:h.port,potential,skill,ambition:h.ambition,caution:h.caution,local:h.local,pay:h.pay,older:h.past,was:own,foreign:0,trained:0,attempts:0,awayYears:0,studies:0,previousPay:h.pay,miss:h.miss,meta};
 });
 const homes=[],quote=o.q37,down=o.down37;
 // One synthetic closing balance per neighbour, conditional on the city's pre-existing path.
 // No choice uses the player's debt or later bankruptcy outcome as an input.
 for(let j=0;j<N;j++){
  const g=who(j),s=1000000+2048*j;
  const r=k=>draw(seed,s+k);
  const ambition=r(0),caution=r(1),local=r(2),u=r(3);
  const sector=u<[.48,.54,.24,.1][g]?0:u<[.70,.79,.51,.28][g]?1:u<[.93,.91,.77,.45][g]?2:3;
  const port=sector<2;
  const skill=r(4)<c(skillP[g]+.17*(+o.training)+.13*(+o.apprentice)+.15*(ambition-.5),.05,.95);
  const amount=m(base[g]+span[g]*r(5)+(o.law===1?1.5:o.law===2?.8:0)-(port&&o.auto===0&&!skill?1:0));
  const potential=wage[g]+(skill?.8:0)+.7*(r(6)-.5);
  const expected=potential*(.63+.18*skill+.07*o.contract-.08*(port&&o.auto===0))+.5;
  const bridge=m(Math.max(0,down+3-amount));
  // Purchase utility uses only available cash, current quotes, preferences and early port conditions.
  const margin=expected-o.fixedMortgage-bridge/5;
  const utility=1.10+1.5*(local-.5)+.46*(o.fixedRent-2)+.55*margin-.09*bridge-1.6*(caution-.5);
  const own=r(7)<logistic(utility);
  const cost=own?o.fixedMortgage:o.fixedRent;
  let cash=m(own?amount-down+bridge:amount-2),pay=0,secure=true,late=0;
  let past=0;
  for(let k=0;k<4;k++){
    const [jobs,per,renew,spend]=o.stage[k];
    const exposed=k>=1&&o.track[9]==='out'&&port&&!skill;
    const chance=c(.72+.13*skill+.04*(g-1)+.04*o.contract-(exposed?.34:0)-(port&&o.auto===0&&!skill?.12:0)
      -(k>=2&&!renew&&port?.14:0)+c((jobs-1000)/1800+(spend-100)*.0015,-.13,.06)+.12*(k>=2&&o.track[10]==='hire'&&port)-(!secure?.10:0),.09,.96);
    const v=r(11+k*3);secure=v<chance;
    pay=secure?potential+sgn(band(r(12+k*3))):v<chance+.5*(1-chance)?1:-1;
    const accident=r(13+k*3)<.045?3:0;
    cash=m(cash+pay-cost+per-accident-Math.min(1,Math.max(0,-cash)*.06)-(k===3&&own&&bridge?bridge+1:0));
    late=cash<0?late+1:0;past+=Number(!secure);
  }
  const f=family(cash,own,own?m(quote-down-4):0,cost);
  f.secure=secure;f.late=late;f.reset=2035;
  const meta=detail?{id:j+1,g,sector,skill,amount,own,bridge:own?bridge:0,cash,principal:f.principal,
      style:caution>.7?'谨慎留钱':local>.68?'偏爱本地':ambition>.55?'愿意学门技术':'看重眼前收入',years:[]}:null;
  homes.push({f,s,g,sector,port,potential,skill,ambition,caution,local,pay,older:past,was:own,foreign:0,trained:0,attempts:0,awayYears:0,studies:0,
              previousPay:pay,miss:+!secure,meta});
 }
 return homes;
}
// One unexpected port-wide interruption or hiring boost affects every exposed worker, including Lin.
// Other households and Lin retain independent offers, emergencies and school outcomes.
function market8(roll,x,delta){
 const u=roll(38);
 return u<.095?-.20:u>.94?.10:0;
}
function stepHouseholds(homes,o,x,b,p,seed,i,ai,rival,delta,portPulse,trainingPool,detail,replay){
 const y=2039+i,t=b.credit,jobGap=c((x.jobs-1000)/1500,-.17,.095),spend=c((x.spend-100)*.005,-.12,.06),exp=x.cargo-88;
 // Vacancies beyond the old cap still improve local matching. Keep AI
 // exposure, contract losses, re-training and upper odds limits intact.
 const extra27=B.v27&&x.jobs>1142.5?.08*(1-Math.exp(-(x.jobs-1142.5)/600)):0;
 const lostContract=!x.renew,subcontract=o.track[9]==='out';
 let active=0,late=0,fail=0,sales=0,provision=0,deficit=0,rentAid=0,board=0,newBad=0,learning=0,abroad=0,grant=0,publicTuition=0;
 const policy=x.control9===2?{...p,voucher:Math.min(2,p.voucher)}:p;
 const rotate=Math.floor(draw(seed,3000+40*39+12+i)*N);
 for(let a=0;a<N;a++){
  const h=homes[(a+rotate)%N],{f,g,port,sector}=h;
  const u=h.s+128+48*i;
  const prior=f.bad,priorHousing=f.board;
  beginYear(f);
  const applyRefi=(!x.foreign9||f.secure)&&f.owner&&f.cash<0&&f.principal>0&&draw(seed,u)<logistic(1.2+1.6*h.caution-.50*f.cash-2*t);
  admission(f,y,x.home,t,p,h.pay,x.per,applyRefi,f.secure);
  let cost=housing(f,y,x.rent,f.secure,false);
  const shock=port?portPulse*(sector===0?1:.70):0;
  const pressure=(subcontract&&sector===0&&!h.skill?.26:0)+(port&&lostContract?.13:0)+
      (port&&o.auto===0&&!h.skill?.09:0);
  const aiRisk=ai*(h.skill?.18:sector===3?.47:port?.51:.26)+delta*(h.skill?.42:1.12);
  const access=.82-(x.strain9||0)*(g<2?.13:.025)+.135*h.skill+.04*(g-1)+jobGap+(port?extra27*(h.skill?1:.5):0)+(port?c(exp*.0013,-.08,.06):spend)+shock-pressure
      -aiRisk-(f.board?.068:0)-.055*t-Math.min(.12,.043*h.miss);
  const odds=c(access+(B.v26?c((.075-B.urban26.u)*.44,-.13,.03):0),.075,.968);
  const localNet=h.potential+(h.trained?.9:0),expected=localNet*odds+(1-odds)*.32;
  // Seek training first if its expected earnings gain covers time and tuition. No knowledge of next draw.
  let tuition=0,study=false,exam=false,away=false,moveFee=0;
  const branch=replay && replay.year===y && replay.id===1+(a+rotate)%N;
  const afterOffer=branch ? replay.future : seed;
  if(!h.skill&&h.attempts<3&&!h.foreign&&y<=(B.end18||2058)-2){
   const publicOffer=o.training?(x.fund>=0?3:1):x.fund>=300?1:0;
   const publicGrant=Math.min(trainingPool-grant,4-publicOffer);
   const fee=m(4-publicOffer-publicGrant);
   const benefit=(.7+Math.max(0,.82-odds)*3.2)*Math.min(5,(B.end18||2058)-y)*.70;
   const score=.85*(benefit-expected-fee)-.6+1.9*(h.ambition-.5)-h.caution*(f.cash<3?1:0);
   const offered=(fee===0||f.cash>=fee+1)&&draw(seed,u+1)<logistic(score)&&draw(seed,u+2)<(1-.68*(x.strain9||0))*(.18+.16*o.training+.05*Math.min(3,h.miss)+Math.min(.20,(B.policy28?.counsel||0)/170));
   if(branch && !offered)throw Error('replay requires a real offer');
   if(offered && (!branch || replay.accept)){
     h.attempts++;study=true;h.studies++;learning++;grant=m(grant+publicGrant);publicTuition+=publicOffer;tuition=fee;
     exam=draw(afterOffer,u+3)<.61+.17*h.ambition+.09*o.training-(f.board?.12:0);
   if(B.policy28&&exam)B.policy28.exam++;
   }
  }
  if(!study&&port&&!h.foreign){
    const outside=(h.skill?5.25:4.15)*(.86-.14*rival)+.15;
    const score=1.10*(outside-expected)-1.9*h.local-.10+.18*Math.min(h.miss,4);
    if(draw(afterOffer,u+4)<logistic(score)&&draw(afterOffer,u+5)<.18+.17*h.skill){h.foreign=3;moveFee=.35}
  }
  let secure=false,pay=0;
  if(study){pay=.2;if(exam){h.skill=true;h.trained=y}}
  else if(h.foreign){
    h.foreign--;h.awayYears++;abroad++;away=true;
    secure=draw(afterOffer,u+6)<c(.83+.09*h.skill-.17*rival,.45,.95);
    pay=secure?(h.skill?5.2:4.1)+sgn(band(draw(afterOffer,u+7))):.65;
  }else{
    const chance=draw(afterOffer,u+8);secure=chance<odds;
    pay=secure?localNet+sgn(band(draw(afterOffer,u+9))):chance<odds+(1-odds)*(h.skill?.62:.49)?1+sgn(band(draw(afterOffer,u+10))):-1;
  }
  if(B.v27&&B.unit27&&port&&secure&&!away){pay+=B.unit27;B.total27=m(B.total27+B.unit27)}
  h.pay=m(pay);h.miss=secure?0:h.miss+1;
  const emergency=draw(afterOffer,u+11),bill=emergency<.02?7:emergency<.075?3:0;
  const familyCost=outlay[g]*Math.min(1,Math.max(0,pay-cost)/2);
  const other=m(.02*Math.max(0,f.cash-3)-(x.strain9||0)*(g<2?1.35:.35)-bill-tuition-moveFee-familyCost);
  settleFamily(f,y,policy,t,x.home,x.rent,secure,h.pay+(B.modern?B.rec[(a+rotate)%N+3]:x.per)+(B.v25?B.insure25((a+rotate)%N+3,h.pay,secure,study?1:0,cost):0),cost,other,null);
  if(!prior&&f.bad)newBad++;
  fail+=+!!f.bad;
  active+=+(f.owner&&f.cash>=0&&f.principal>0);late+=+(f.owner&&f.cash<0&&f.principal>0);sales+=f.sale;provision+=f.provision;rentAid+=f.help;board+=+f.board;
  deficit+=f.unmet+Math.max(0,-f.cash)*.12+f.paid*.35;
  if(detail){
    const net=m(f.cash-f.claim+(f.owner?x.home-f.principal:0));
    const action=study?(exam?1:2):away?(secure?3:4):secure?5:pay<0?6:7;
    const reasons=study?1:away?2:port&&portPulse<0?3:pressure>.2?4:aiRisk>.2?5:6;
    h.meta.years.push({y,action,reasons,secure,cost,pay:h.pay,aid:f.help,bill,tuition,cash:f.cash,net,claim:f.claim,loan:f.principal,
       housing:f.board?2:f.owner?0:1,first:f.bad,write:f.discharged,sale:f.sale,stable:!!(f.good>=3&&f.secure&&f.cash>=3),back:!!(f.bad&&f.good>=3&&f.secure&&f.cash>=3),
       refi:f.refi===y,restore:priorHousing&&!f.board,paid:f.paid,unmet:f.unmet,exam,moveFee});
  }
 }
 b.active=active;b.late=late;b.forced=sales;b.loss=m(provision);b.aid=m(rentAid);
 // Missing spending, forced sales and housing insecurity feed through next year's demand.
 b.pain=c(.54*b.pain+.46*(.09*deficit+.11*board+.20*sales+.15*late),0,10);
 return {fail,newBad,board,learning,abroad,grant,publicTuition,aid:m(rentAid),late,sales};
}
function outcomes(homes,linYear,detail){
 let midPort=0,midPortN=0,midDock=0,midDockN=0,ever=0,adult=0,now=0,same=0,mid=0,port=0,portN=0,high=0,low=0,midTier=0,firstWindow=0,everBoard=0,training=0,commute=0,owners=0,boughtFail=0;
 const years=Array((B.end18||2058)-2038).fill(0);
 for(let h of homes){
   const f=h.f,had=!!f.bad;
   ever+=+had;adult+=+(had&&f.good>=3&&f.secure&&f.cash>=3);
   now+=+(f.claim>0);same+=+(had&&linYear===f.bad);
   firstWindow+=+(had&&linYear&&Math.abs(f.bad-linYear)<=1);
   midPortN+=+(h.g===1&&h.port);midPort+=+(h.g===1&&h.port&&had);
   midDockN+=+(h.g===1&&h.sector===0);midDock+=+(h.g===1&&h.sector===0&&had);
   mid+=+(had&&h.g===1);low+=+(had&&h.g===0);high+=+(had&&h.g===3);midTier+=+(had&&h.g===2);
   portN+=+h.port;port+=+(had&&h.port);everBoard+=+!!f.everLost;training+=+!!h.trained;commute+=+!!h.awayYears;
   owners+=+h.was;boughtFail+=+(had&&h.was);
   if(had&&f.bad>=2039)years[f.bad-2039]++;
 }
 return {midPort,midPortN,midDock,midDockN,opening:years[0],ever,adult,now,same,mid,port,portN,high,low,midTier,firstWindow,everBoard,training,commute,owners,boughtFail,
        years,homes:detail?homes.map(h=>h.meta):null};
}
module.exports={levels,sectors,newHomes,market8,stepHouseholds,outcomes};

};
const mem={};function load(n){if(!mem[n]){const m={exports:{}};F[n](m,load);mem[n]=m.exports}return mem[n]}return kind==='credit'?load('./credit.cjs'):load("./model.cjs").simulate8}

// ---- district9
'use strict';
const Credit9=createKernel82('credit');
const District9=(()=>{
 const C=Credit9,R=Math.round;
 const labels=['市政府出资','股东补钱','外地入股'];
 function start(x){
  const k=Bank9.start();
  x.fund=950;x.bank=520;x.civic=k;
  x.ward=x.ward.map(h=>{
    const own=draw(x.seed,h.s+87)<[.13,.22,.38,.55][h.g];
    const amount=own?R(20+draw(x.seed,h.s+88)*24):0;
    const f=C.family(h.cash,own,amount,own?4:3);f.reset=2027;f.secure=true;if(own&&B.loan)B.originate(f,2027,Math.floor(10+20*draw(x.seed,h.s+90)));
    return {...h,renting:!own,f,priorOwner:own};
  });
  return x;
 }
 function hearing(x,a){
   const k=Bank9.hearing(x.civic,a);
   return {...x,civic:k,fund:x.fund-(a===0?72:0)};
 }
 function credit(x){const k=x.civic;return clip(k.credit+(k.foreign?.21:0)-(k.policy===0?.12:0),.02,.96)}
 function terms(x){
   const k=x.civic,t=credit(x),good=x.secure||x.skill;
   const limit=R((good?14:10)*(1-.69*t))+(k.policy===0?2:0);
   const bridge=!x.lin?.claim&&!x.lin?.board&&x.cash>=-1&&x.price+3-x.cash<=limit&&(!k.foreign||good||x.cash>=x.price-2);
   const tight=k.level===2||k.credit>.34||k.foreign;
   const ration=R(35*k.credit+(tight?55:0)+(k.foreign?28:0));
   return {limit,bridge,tight,ration};
 }
 function scene(x,n,p){
  const k=x.civic,v=terms(x);
  if(n===7)for(const o of p.choices)if(o.title==='找同事周转买下')o.title='向银行借周转款';
  if(n===7&&!v.bridge&&p.choices.some(o=>o.id==='advance')){
    p.choices=p.choices.filter(o=>o.id!=='advance');
    p.body+=k.foreign?'外地总行不批这笔周转款。':x.lin?.claim?'旧债还未结清，银行停了周转额度。':'银行核过积蓄与工资，没批周转款。';
    if(p.choices.length===1)p.choices.push({id:'rent',title:'合租一间小屋',desc:'有人分担房租，家里要搬远些，眼下多留一点现金。',tag:'shared',cost:{cash:2,jobs:-6}});
  }
  if(n===8){
    const loan=p.choices.find(o=>o.id==='loan');
    if(loan){
      if(k.level===2&&x.bank<150&&!x.contract){
        p.choices=p.choices.filter(o=>o!==loan);p.body+='主航线已丢，银行拒绝续贷。';
      }else if(v.tight){
        loan.desc='银行削减额度并加收利息。'+(loan.tag==='hire'?'贷款的条件是保留本地岗位。':'能保住持股，改造款可能还差一截。');
      }
    }
  }
  if(n===9&&k.level===2)p.body+='银行只肯牵线，缺钱时外部财团会拿走更多股份。';
  return p;
 }
 function next(h,x,n,o){
   const k=x.civic,e=x.eco,y=2027+n,t=credit(x),f={...h.f,cash:h.cash};
   C.beginYear(f);
   const strain=Bank9.hardship(k.quality);
   let bridge=h.bridge,buy=false,upfront=0;
   if(n===7&&!f.owner&&!f.board&&!f.claim&&(!f.badLast||y-f.badLast>=4)&&o.buy9){
     const need=cent(Math.max(0,e.principal+3-h.cash));
     const limit=R((o.steady?15:8)*(1-.76*t))+(k.policy===0?2:0);
     if(need<=limit&&(!k.foreign||o.steady||h.cash>=e.principal)){
       f.owner=buy=true;f.principal=cent(e.home-e.principal);f.cost=e.mtg;f.reset=y;if(B.loan)B.originate(f,2035);bridge=need;
       upfront=bridge-e.principal;
     }
   }
   if(n===7&&!f.owner&&!f.board){f.cost=e.fixedRent;f.reset=y;upfront=-2}
   const cost=buy?e.rent:C.housing(f,y,e.rent,h.steady,!f.owner&&n<7);
   const bill=draw(x.seed,h.s+1200+32*n+8)<.045+.05*strain?3:0;
   const fee=cent(strain*(h.g<2?1.35:.35)+(o.who.includes('跨港')?.35:0));
   const repay=n===11&&bridge?bridge+1:0;
   f.cash=cent(f.cash+upfront);
   const help=k.stage===2?{...C.plans.E,voucher:2}:C.plans.E;
   const support25=B.v25?B.insure25(h.id+2,o.pay,o.steady,o.who.includes('培训')?1:0,cost):0;
   C.settleFamily(f,y,help,t,e.home,e.rent,o.steady,o.pay+(B.modern?B.rec[h.id+2]:e.per)-fee+support25,cost,o.grant-h.grant-bill-repay);
   if(n===11)bridge=0;
   return {...o,f,support25,cash:f.cash,late:f.late,bridge,renting:!f.owner,arrears:f.claim,who:f.sale?'卖房还债':f.badLast===y?'申请破产':o.who};
 }
 function year(before,x,n,d){
   const k=before.civic,e=x.eco,y=n+2027,t=credit(before),a=Bank9.hardship(k.quality);
   x.ward=before.ward.map(h=>next(h,x,n,Ward82.next(h,x,n)));
   const book=Bank9.book();
   for(const h of x.ward){
    Bank9.add(book,h.f);book.credit+=h.bridge;book.cases+=+(h.f.badLast===y);book.aid+=h.f.help;
   }
   // The early protagonist's wages are already net of rent; start a full loan account at purchase.
   const f={...(before.lin||C.family(before.cash,false,0,e.rent)),cash:before.cash};
   C.beginYear(f);
   if(n<8){
     if(n===7){
       f.owner=x.house==='自住房';f.principal=f.owner?cent(e.market-e.principal):0;
       f.cost=f.owner?e.fixedMortgage:e.fixedRent;f.reset=y;if(B.loan&&f.owner)B.originate(f,2035);
     }
     const waiting=n<4&&x.auto===0;
     const steady=n<4?!waiting:!!x.secure;
     const exclude=n>=4&&['learn','repair'].includes(x.track[n]);
     const support=B.v25?B.insure25(1,steady?4:waiting?1:x.station==='待业'?-1:1,steady,exclude?1:0,e.rent):0;
     let flow=cent(x.cash-before.cash+support-(n>=4?a*(x.skill?.45:1.15):0));
     if(f.claim>0){
       const paid=cent(Math.min(f.claim,.7*Math.max(0,flow)));
       const release=cent(f.book*paid/f.claim);
       f.book=cent(f.book-release);f.provision-=release;f.claim=cent(f.claim-paid);flow-=paid;f.age++;
       if(f.age>=5&&f.claim){f.provision+=f.claim-f.book;f.book=0;f.written+=f.claim;f.claim=0;f.discharged=y}
     }
     f.cash=cent(f.cash+flow);f.late=f.cash<0?f.late+1:0;
     if(!f.owner&&f.cash< -C.limit(f,t,!!x.secure,y)){
       if(f.claim||C.limit(f,t,!!x.secure,y)===0){f.board=true;f.cash=0;f.everLost||=y}
       else C.file(f,y,C.plans.E);
     }
     if(f.board&&f.cash>=3){f.board=false;f.cash=cent(f.cash-1)}
     f.secure=!!x.secure;
   }else{
     const w=x.flow;
     const extra=x.v111?closePlan111(before,x,n,f,w):0;
     const deferred=x.plan111?.id==='defer'&&f.owner;
     const cost=deferred?(B.loan?B.service(f,y,true):cent(f.cost-1)):C.housing(f,y,e.rent,!!before.secure,false);
     if(x.v111){d.station=x.station;d.secure=x.secure;d.employed=x.employed}
     const loss=cent(a*(x.skill?.45:1.1)+(x.promises.includes('shared')?.15:0));
     const inc=cent(w.pay+(B.modern?B.rec[1]:e.per)-loss+(B.v25?B.insure25(1,w.pay,w.secure,0,cost):0));
     C.settleFamily(f,y,k.stage===2?{...C.plans.E,voucher:2}:C.plans.E,t,e.home,e.rent,w.secure,inc,cost,w.award-w.repay+extra);
     x.house=f.owner?'自住房':f.board?'借住':'长租房';
     x.flow=d.flow={...w,cost,interest:f.interest,net:cent(f.cash-before.cash),charge:loss,
      why:w.why+(f.sale?'房贷断供，银行已经卖房抵债。':'')+(f.badLast===y?'余债进入破产程序。':'')+(f.board?'家里暂时借住。':'')};
   }
   if(B.modern&&n>=7){
     B.familyYear(1,f,y,x.station,x.flow?.pay||0);
     for(const z of x.ward)B.familyYear(z.id+2,z.f,y,z.who,z.pay);
   }
   x.lin=f;x.cash=f.cash;d.cash=cent(x.cash-before.cash);
   Bank9.add(book,f);book.credit+=x.loan;book.aid+=f.help;
   // Pilot households approximate the housing market. Their housing grants are paid from the budget.
   if(B.v25){
     B.shenPre=cent(B.shenPre+B.insure25(0,2,true)); B.zPre=cent(B.zPre+B.insure25(2,3,true));
     const ledger=B.close25(x,e.per);e.support25=ledger;ledger.invest=e.capex;
     if(n>=8){x.flow.net=cent(f.cash-before.cash);x.flow.insurance25=ledger.linFee;x.flow.relief25=ledger.lin}
   }
   book.aid=cent(book.aid); x.fund=cent(x.fund-book.aid);d.fund=cent(x.fund-before.fund);
   x.pending9=book;
   if(n%4!==3)close(x,before,n,d);
   return x;
 }
 function close(x,before,n,d){
   const e=x.eco,k=x.civic,h=x.pending9;
   if(B.kind==='personal'&&[2034,2038].includes(2027+n)){
     const pair=[{cash:5+B.shenPre},x.lin,{cash:e.zhouDiv+B.zPre},...x.ward.map(z=>z.f)];
     B.trade(pair,2027+n,valuation4(x).firm);
     B.zPre=pair[2].cash-e.zhouDiv;B.shenPre=pair[0].cash-5;
     x.cash=x.lin.cash;x.ward=x.ward.map(z=>({...z,cash:z.f.cash}));
   }
   const sheet={fund:x.fund,bank:x.bank,tax:e.tax,dues:e.dues,margin:e.budget+e.interest-(e.support25?.net||0),
     value:valuation4(x).firm,profit:e.profit,publicShare:e.publicShare,loan:x.debt};
   x.civic=Bank9.close(k,sheet,h,2027+n,band(draw(x.seed,7120+n)));
   x.fund=sheet.fund;if(B.v25)e.support25.final=x.fund;
   if(B.v26){const a=B.path26.at(-1);a.fund=x.fund;a.portJobs=x.jobs;a.cargo=e.cargo;a.quality=x.civic.quality;a.linBad=!!x.lin.bad;a.station=x.station}
   x.bank=sheet.bank;x.eco={...e,publicShare:sheet.publicShare};
   x.lin={...x.lin,cash:x.cash};x.ward=x.ward.map(v=>v.cash===v.f.cash?v:{...v,f:{...v.f,cash:v.cash}});
   delete x.pending9;
   d.fund=cent(x.fund-before.fund);d.bank=cent(x.bank-before.bank);
 }
 function election(x,t,a){
   const z=Ward82.election(x,t,a),s=z.s,v=s.votes[t];
   close(s,x,t*4+3,z.entry.d);
   if(!t){
     const charged=s.civic.policy===0?72:0;
     z.entry.d.fund=cent(z.entry.d.fund-charged);
     z.entry.detail='银行听证选择「'+labels[s.civic.policy]+'」。'+(charged?'增资支出 72 万。':'')+z.entry.detail;
   }
   v.check=judge(s,t);
   return z;
 }
 return {start,hearing,credit,terms,scene,year,election,labels};
})();

{const base=Ward82.pack;
 Ward82.pack=h=>{
  const o=base(h);
  if(o.bank9){
   const seed=h.s.seed;
   const a=District9.start({...launch4(seed,7),ward:Ward82.start(seed)});
   o.starts=[...o.before,...a.ward.map(t=>Math.round((t.cash+(t.f.owner?54-t.f.principal:0))*100)/100)];
  }
  return o;
 };
}

// ---- policy11
'use strict';
// A seed fixes the opening and subsequent shocks. Promises, laws and capacity
// decide which consequences actually reach the council. No new RNG calls on replay.
function chain11(x,n,p,a,q){
 const has=tag=>x.promises?.includes(tag),drawAt=i=>draw(x.seed,11900+i);
 if(x.v111&&n===0&&draw(x.seed,14100)<1/3){
  if(drawAt(0)<.5)return q(10,'六点关门的托儿所','港口要改成全天卸货。托儿所六点关门，二十多位工人把夜班申请退了回来。',
   a('mixed','把托儿所开到夜里','市里出钱请老师值夜，港企只把一半泊位改成无人作业。',{fund:-92,jobs:35},'care111'),
   a('slow','让公司另开一班白班','保留老岗位，企业多付工资，卸船速度暂时提不上来。',{bank:-105,jobs:23,cap:-2},'days111'),
   a('robot','夜里全交给无人吊机','装船快了。夜班取消，白天的岗位不够分。',{jobs:-26,cap:5},'closed111'));
  return q(4,'海水漫过卸货线','涨潮时，旧码头的电缆泡了水。保险公司只肯赔一部分，船东在等复工日期。',
    a('slow','先修堤，让老班组复工','留下原班人马，市里承担堤坝维修费。',{fund:-175,jobs:26},'seawall111'),
    a('mixed','抬高一半泊位，另一半停工','市里和港企一起出钱，工人轮流上岗。',{bank:-47,jobs:8,cap:-3},'raised111'),
    a('robot','把货移到高地的无人码头','新港吞吐量大，原来的装卸工没了活，老堤还得修。',{bank:-108,cap:7,jobs:-21},'upper111'));
 }
 if(n===1&&(has('care111')||has('days111')||has('closed111')))return q(7,'带孩子去上课？',
   has('care111')?'托儿所延长了时间，夜校也来申请名额。空位只够开一个班。':has('closed111')?'夜班没了，回来报名学维修的家长问，教室旁边能不能腾一间屋看孩子？':'白班都排满了，技校的课也在白天。有工人想把培训挪到晚上。',
   a('school','在技校旁开晚托班','工人白天能挣钱，晚上免费学维修。市里得再雇人带孩子。',{fund:-94,jobs:24},'nightSchool'),
   a('crew','让公司带薪培训','不脱产，学徒能领工资。港企要添一笔开支。',{bank:-62,cap:3},'bench'),
   a('grant','把托育补贴发给家庭','钱到家里，怎么花自己定。上课和托育都得自费。',{fund:-55,cash:2},'relief'));
 if(n===1&&(has('seawall111')||has('raised111')||has('upper111')))return q(8,'旧港的水泵又停了',
   has('seawall111')?'堤修好了，泵站却还得靠人守着。守夜的几个电工明年就退休了。':'高处的货柜保住了，老街还在积水。码头和社区都来借电工。',
   a('crew','给泵站招一批学徒','港企出钱带新人，能轮流照看泵站和吊机。',{bank:-65,jobs:12},'bench'),
   a('school','为老街办免费电工班','市里负担学费。毕业后既能进港，也能给街坊做维修。',{fund:-61,jobs:35},'grid'),
   a('grant','赔偿住户，维修外包','家庭先拿到补偿，外地队伍干得快，但不带本地学徒。',{fund:-78,cash:1,cap:4,jobs:-21},'relief'));
 if(n===0)return [
 q(0,'夜班的最后一班车','末班车九点开走，码头十一点换班。公司说，接不到工人，就让无人吊机干到天亮。',
 a('mixed','把末班车延到午夜','市里补贴公交，部分夜班改用机器。',{fund:-58,jobs:29},'bus'),
 a('slow','让港企派车接送','公司先付车钱，老班组全部留下，吊机明年再换。',{bank:-82,jobs:22},'shuttle'),
 a('robot','夜里只开无人泊位','货船不用等人，夜班工人得另找工作。',{cap:4,jobs:-15},'dark')),
 q(1,'锁住的控制柜','厂家肯免费装一批无人吊机，条件是十年内只许他们维修。老电工拿着扳手问，以后坏了谁能开这个柜子？',
 a('robot','签十年独家合同','省下安装费，机器接管夜班，本地维修铺也要丢单。',{bank:130,jobs:-25},'vendor'),
 a('mixed','花钱买下图纸','市里出钱，部分老工人转去修新机器。',{fund:-78,jobs:30},'open'),
 a('slow','和邻港合建维修厂','先给老吊机延寿。港企要出资，老师傅能留下。',{bank:-68,jobs:19,cap:3},'jointShop')),
 q(2,'码头和医院抢电','新电缆明年才到。医院的新病房和无人码头都等着送电，变电站今夜只能接通一边。',
 a('slow','先给病房送电','码头靠人手卸货，船期延误，港企要赔钱。',{bank:-75,jobs:24},'clinic'),
 a('robot','让无人码头先开工','撤掉夜班，优先保船期。市里得替医院租发电机。',{fund:-95,cap:5},'generator'),
 a('mixed','错峰供电','轮流开机，部分工人转去白班。居民得忍受夜里的噪声。',{bank:-40,jobs:15,cap:-2},'noise')),
 q(4,'一张快到期的船票','邻港招走了一批吊机司机。渡轮今晚开，工会想在开船前听到市里的答复。',
 a('slow','给留下的司机补贴','市里替码头出一部分工资，暂缓裁员。',{fund:-125,jobs:36},'stay'),
 a('mixed','开通跨港通勤船','双方共用一批司机。市里出船钱，港企改造一半泊位。',{fund:-38,cap:3},'ferry'),
 a('robot','改用无人吊机','不用等人回来。撤掉夜班，港企把钱花在设备上。',{bank:-60,cap:6},'empty'))
 ][Math.floor(drawAt(0)*4)];
 if(n===1){
  if(has('vendor'))return q(13,'一颗螺丝也不能换','吊机报警，厂家说最快下周派人。电工会修，可拆封条就要赔违约金。',
   a('crew','认下原厂的培训费','港企再付一笔钱，学徒能领工资。维修仍得找厂家。',{bank:-65,cap:3},'locked'),
   a('school','解约，给技校买设备','市里出违约金，工人免费学。以后本地也能接维修单。',{fund:-74,bank:-42,jobs:33},'open'));
  if(has('open')||has('jointShop'))return q(9,has('open')?'图纸摊上了课桌':'两座港口，一间车间',has('open')?'图纸买回来了，能看懂的只有几位老师傅。第一批学员该跟谁学？':'邻港愿意分一半订单，条件是两边的学徒都能进厂。北汐的工人已经在门外等了。',
   a('crew','把订单交给老班组','公司付学徒工资，优先带本地人，外港订单会少些。',{jobs:20,cap:-2},'bench'),
   a('school','办两港通用的技校','市里付学费，证书在对岸也能用。',{fund:-30,cap:6},'crossCert'),
   a('grant','先给工人发安置费','现钱能救急，车间缺人，只好把一部分活让出去。',{cash:2,fund:-54,jobs:-28},'relief'));
  if(has('bus')||has('shuttle')||has('dark'))return q(8,has('dark')?'空下来的候车室':'回程车上还有空位',has('dark')?'停了夜班，候车室空了。失业的工人打听，能不能把这里改成教室？':(has('bus')?'午夜公交':'公司的接送车')+'回城时经过技校。校长说，肯把车停到校门口，就能多开一班夜校。',
   a('school','开免费夜校','市里出钱，让工人少跑一趟。往后学技术能少花些生活费。',{fund:-62},'nightSchool'),
   a('grant','把钱换成临时生活费','今年先帮家里渡过难关，明年上课得自费。',{cash:1,fund:-31},'relief'),
   a('crew','交给港企办学徒班','公司承担工资，只教码头用得上的技术。',{bank:-32,jobs:14},'bench'));
  if(has('clinic')||has('generator')||has('noise'))return q(7,'新电缆到了',has('generator')?'医院终于退了发电机。市里欠着租金，转岗预算只够再办一件事。':has('noise')?'居民不肯再听半夜的吊机声。新线接好后，谁来值守白班？':'病房已经启用，码头准备接电。谁来照看新设备？',
   a('crew','让港企招电工学徒','公司付工资，改造加快。',{bank:-47,cap:6},'bench'),
   a('school','免费教工人检修电网','社区也能招到电工，市财政要多负担一笔。',{fund:-52,jobs:38},'grid'),
   a('grant','给受影响的家庭发钱','居民拿到补偿，港企另请外地人。',{bank:-52,jobs:-20,cash:1},'relief'));
  return q(11,'对岸也在裁人',has('stay')?'留下的司机工资补贴快到期了。':has('ferry')?'通勤船的月票刚印好，邻港就把招聘告示撕了。':'离开的司机又坐船回来了，邻港也用上了无人吊机。',
   a('grant','发三个月过渡费','让工人先有钱过日子，明年再自己找活。',{fund:-35,cash:1},'relief'),
   a('school','和渡轮公司合办技校','市里出学费，两岸都认这张证。',{bank:-58,fund:40},'crossCert'));
 }
 if(n===2){
  if(x.fund<300&&drawAt(2)<.68)return q(2,'市里还发得出工资吗？','上一笔拨款刚出去，财政局就来催卖地。西岸还有一排旧宿舍。',
    a('market','带着宿舍一起拍卖','立刻补预算，工人搬家，买房也更贵。',{fund:56,jobs:-12},'luxury'),
    a('yard','把仓库租给港企','保留宿舍，港企付租金。货车能少绕一段路。',{bank:-75,cap:4},'road'));
  if(has('relief'))return q(3,'补贴没能留住租客','租金一涨，去年的安置费很快就花完了。西岸房东想把旧楼整片卖掉。',
   a('housing','接下旧楼改成合作住房','压低首付，市里承担翻修费。',{fund:58,jobs:14},'renovate'),
   a('yard','改建仓库，给租客搬家费','货车有了去处，住户得重新找房。',{fund:-72,cash:1},'road'),
   a('market','交给开发商','卖地能补回安置费，下一批购房者得多掏钱。',{fund:30},'luxury'));
  if(x.law===2&&drawAt(2)<.7)return q(15,'市政府的第一次股东会','市里入股后有了发言权。港企想租下西岸地块，工会希望先建宿舍。',
   a('yard','支持扩建堆场','港企出钱赶工，市里收租，工人还得等房。',{bank:-90,cap:6},'road'),
   a('housing','让公司合建职工住房','工人少付首付，市里和公司一起出资。',{fund:112,bank:-130,jobs:19},'renovate'));
  if(has('bench')||has('grid')||has('crossCert')||has('nightSchool'))return q(3,x.apprentice?'学徒住在工具间':'校门口的招租单',x.apprentice?'第一批学徒拿了工资，还是租不起附近的房子。港企正好想买下技校旁边的旧厂房。':'课还没上完，学员们先被涨租的房东赶了出来。技校旁的旧厂房能不能住人？',
   a('housing','把旧厂改成平价公寓','市里承担改造费，工人更容易买房。',{fund:38,jobs:14},'renovate'),
   a('market','拍卖厂房兴建商住楼','市里能收一笔钱，房价会上去。',{fund:52},'luxury'),
   a('yard','开实训仓库','公司招人，货物周转更快，住宿还得自己想办法。',{bank:-42,cap:4,jobs:16},'road'));
  return p;
 }
 if(n===3){
  const gap=124-x.cap;
  if(gap>0)return q(4,has('road')?'货到了，船还在等':'还差一张验收单',(has('road')?'西岸通车了，泊位却跟不上。':x.track[2]==='housing'?'房子动工了，扩港的钱还没着落。':'土地款到账，船东也到了。')+'年运力还差 '+gap+' 万吨。船东只肯多等一个月。',
   a('rail','市里接通货运专线','扩容快，市里得动用储备金。',{fund:has('road')?76:0},'link'),
   a('private','港企租一条浮桥','公司出钱，能不能赶上验收还得看潮水。',{bank:x.law===2?30:-25},'pier'),
   a('wait','放弃抢单，留住维修队','接受失去主航线，市里改出钱保一批本地工作。',{fund:-108,jobs:74},'shelter'));
  if(x.track[2]==='housing')return q(3,'新房钥匙交给谁？','主航线的运力已经够了。第一批住房收到两摞申请，一摞来自失业工人，一摞来自刚到港的技师。',
   a('wait','优先安置失业家庭','市里再补贴一笔搬家费。招技师得另想办法。',{fund:-122,cash:x.auto===0?2:0},'shelter'),
   a('private','让港企包租，招技师扩建','港企出钱扩容，本地工人还得等下一批房。',{jobs:43,bank:28},'specialists'),
   a('wait','公开抽签','不再追加预算，给下一届留些钱。',{},'lottery'));
  if(x.track[2]==='yard')return q(8,'仓库里的第一场罢工','西岸的仓库开门了，运力也够了。工人不肯再签按天结算的合同，货车一直堵到桥头。',
   a('wait','港企改签长工','多留一批本地岗位，企业承担工资，工会更容易动员。',{jobs:68,bank:-155},'organize'),
   a('private','调外地设备进场','公司花钱继续扩容，一部分本地工人得走。',{jobs:-64,bank:55},'bypass'),
   a('wait','市里补贴轮班','多几个人有活干，市财政出钱。',{jobs:36,fund:-88},'shareWork'));
  return q(2,'卖地的钱还剩一笔','运力已经够了。房价涨了，工人要求补贴。董事会也在等这笔钱，想赶在邻港前面开第二条线。',
    a('wait','给搬家的租户补贴','市财政出钱，租房家庭多一笔积蓄。',{fund:-136,cash:2},'shelter'),
    a('rail','把卖地款投进铁路','市里再添一笔，给下一轮竞争留足运力。',{jobs:22},'link'),
    a('wait','先留着应急','保留市里的钱，不再给住户补贴。',{},'reserve11'));
 }
 if(x.v111&&n>=4)p=more111(x,n,p,a,q);
 if(n===4){
  if(x.v111&&has('care111')&&has('nightSchool'))p.body+='技校旁边开了晚托班，来上课的工友多了。';
  if(x.training&&!p.choices.some(o=>o.id==='learn'))p.choices.push(a('learn','去技校报到','市里免学费，日常开支得自己出。'));
  for(const o of p.choices)if(o.id==='learn'&&has('nightSchool')){
   o.cost.cash=(o.cost.cash||0)+1;o.desc=(x.v111&&o.tag==='noCar111'?'卖车补贴家用，以后去邻港得换车。':'')+'市里开了免费夜校，白天还能接活。';
  }
 }
 if(n===5){
  if(!p.choices.some(o=>o.id==='union'))p.choices.push(a('union','回码头替工友谈判','放弃一笔工钱，换取夜班和外包补偿。',{cash:-1}));
  const u=p.choices.find(o=>o.id==='union');
  u.title='工会 · '+u.title;
  u.desc+='签约后，工会将号召大家投给同一党。';
  if(has('organize')){u.cost.cash=(u.cost.cash||0)+1;u.desc+='西岸的工友愿意补贴误工。'}
 }
 if(n===5&&x.skill&&has('crossCert')){
  const o=p.choices.find(o=>o.id==='route');
  if(o){o.desc+='两港都认这张证，能多领技术津贴。';o.cost.cash=(o.cost.cash||0)+2}
 }
 if(n===9&&has('open'))for(const o of p.choices)if(o.id==='in'){
  o.cost.bank=(o.cost.bank||0)+64;o.desc+='当年买下的图纸省了一笔授权费。';
 }
 return p;
}
function unionCall11(x,t){
 if(!x.v11||!x.union||!t)return null;
 const shortage=t===2&&x.track[9]!=='out'&&!x.renew&&x.bank<400;
 const reason=shortage?'没续上长约，公司手头又紧。工会想先争取扩港订单。':t===2&&x.track[9]==='out'?'外包补偿拿到了，工友想争取一份长期工作。':t===2&&x.track[11]==='workers'?'工人有了董事席位，想多保住一些本地岗位。':'林川牵头签下集体合同，工友想保住夜班。';
 return {party:+shortage,reason,members:0,backers:0,changed:0,
  rate:clip(.24+(x.promises.includes('organize')?.12:0)+(x.track[9]==='out'?.12:0)+.20*draw(x.seed,11907+t),.22,.64)};
}
function unionResult11(v){
 const u=v.union11;
 if(!u)return '';
 return '工会团结投票 · '+u.members+' 户工友中，'+u.backers+' 户投给了'+parties[u.party]+'。其中 '+u.changed+' 户因号召改变了选择。'+(u.tipped?'少了这次动员，胜出的会是'+parties[1-v.winner]+'。':'这次动员没有改变胜负。');
}

// BX111: a household contract starts next year. Keep the 2034 election
// separate from the first payment, and record which offer the family took.
function offers111(x){
 const f=x.lin,own=!!f?.owner,cert=x.skill;
 const entries=[
  {id:'save',title:own?'留足现金，按原计划还贷':'保留积蓄，先接手里的活',
   desc:(x.track[5]==='route'&&!x.coop&&!x.exclusive?'继续跑外运。':'留在北汐找活。')+'不另签合同，断工就靠存款撑过去。'},
  {id:'cross',title:B.v26?(cert?'坐船通勤，去邻港检修':'自费考证，争取跨港通勤'):(cert?'投简历到邻港检修队':'自费考证，去邻港应聘'),
   desc:(cert?'先付跨港登记费。':'先交学费，考过才能应聘。')+(B.v26?'录用后住在北汐，自己买船票。日后在对岸站稳了脚，家人可能跟过去。':'一旦录用，四年内只接对岸的活，自己出船票。')}
 ];
 if(own){
  const pay=cent(Math.min(6,Math.floor(Math.max(0,x.cash-3-x.loan)*.8),Math.floor(f.principal*.5)));
  if(pay>=3){
   const cut=cent((f.cost-(B.loan?0:1))*pay/f.principal);
   entries.push({id:'pay',pay,cut,title:'拿一笔积蓄提前还贷',desc:'少欠一笔本金，往后每年少付利息。万一停工，手里的钱也少了。'});
  }else entries.push({id:'defer',title:'和银行谈四年只付利息',desc:'先把月供降下来，给家里留点钱。本金一分没少，还款要往后延。'});
 }
 entries.push({id:'pool',title:'加入工友的断工互助会',desc:'每年交会费。没工开或只接到零活时能领补助，工作一直稳定就领不到。'});
 return entries;
}
function question111(x){
 const choices=offers111(x),f=x.lin,pre=choices.find(v=>v.id==='pay'),owe=f.owner,course=!x.skill;
 const title=owe?(pre?'刚拿到钥匙，存款怎么用？':'房贷下个月就要扣了'):x.house==='借住'?'搬出去之前，靠什么过渡？':'租约签完，下一笔钱花在哪儿？';
 const body=(x.exclusive?'签约金只发这一次。':x.coop?'修理铺明年有没有订单，还得等港企开标。':x.union?'集体合同管得了外包补偿，管不了每年有多少活。':'邻港又添了一批无人吊机。')+(owe?'家里每年要还 '+f.cost+' 万房贷。':'家里还得留出住处的钱。')+'明年起，你想先顾哪一头？';
 const transport=x.promises.includes('noCar111')&&!x.promises.includes('near111')?1.1:.8;
 const fine=(course?'检修课学费 2 万，考过才有资格。':'跨港登记费 0.6 万。')+'录用后每年花 '+transport+' 万通勤，四年期满后可以再应聘。'+
 (pre?'提前还贷 '+pre.pay+' 万，每年少付 '+pre.cut+' 万利息。':owe?'前四年各少还 1 万本金，首年另付剩余本金的 2% 作手续费。':'')+
 '互助会从 2035 年到 2042 年每年收 0.6 万。断工一年补 2.4 万，最多补三年。';
 return {pic:owe?10:8,title,body,choices,fine,unavailable16:B.v16?staff16.unavailableLoans(x,choices):[]};
}
function contract111(x,i){
 const o=offers111(x)[i];
 if(!o)throw Error('choice');
 return {...o,fare:x.promises.includes('noCar111')&&!x.promises.includes('near111')?1.1:.8,course:!x.skill,fees:0,aid:0,paid:0,years:0,away:0,started:0,claims:0};
}
function closePlan111(before,x,n,f,w){
 const c=x.plan111={...before.plan111},year=2027+n,first=n===8;
 let message='',fee=0,payout=0;
 if(c.id==='cross'){
  if(first){
   fee=c.course?2:.6;
   if(c.course){
    x.skill=draw(x.seed,13003)<(.61+(x.training?.14:0)+(x.apprentice?.07:0));
    message=x.skill?'自费考到了维修证。':'这次没考过，暂时去不了邻港。';
   }
  }
  if(x.skill&&!c.started&&draw(x.seed,13020+n)<(.27+(x.track[9]==='out'?.16:0)+(!w.secure?.12:0))){
   c.started=year;c.years=4;
  }
  if(c.years>0){
   c.years--;c.away++;fee=cent(fee+c.fare);
   const full=draw(x.seed,13050+n)<.83;
   w.secure=x.secure=full;x.employed=full;
   w.pay=full?6+Math.sign(band(draw(x.seed,13070+n))):1;
   w.station=x.station=full?'外地检修':'外地零工';
   w.why='邻港合同生效，放弃本港工钱。'+(full?'在对岸修设备。':'对岸也只有零工。')+'船票自付。';
  }else if(x.skill)message+='邻港还没招人，先做原来的工作。';
 }
 if(c.id==='pay'&&first&&f.owner){
  f.principal=cent(f.principal-c.pay);f.cost=cent(f.cost-c.cut);if(B.loan)B.recast(f);
  f.cash=cent(f.cash-c.pay);c.paid=c.pay;
  message='提前还了 '+c.pay+' 万本金，按当前利率每年少还约 '+c.cut+' 万。';
 }
 if(c.id==='defer'&&f.owner){
  if(first)fee=cent(.02*f.principal);
  message='宽限期内只付利息，本金没减少。';
 }
 if(c.id==='pool'){
  fee=.6;
  if(!w.secure&&c.claims<3){payout=2.4;c.claims++}
  message=payout?'断工互助会补了 2.4 万。':'这年没领到互助金。';
 }
 c.fees=cent(c.fees+fee);c.aid=cent(c.aid+payout);
 w.why+=message+(fee?'另付 '+fee+' 万。':'');
 w.planFee=fee;w.planAid=payout;
 return cent(payout-fee);
}

// Keep a promise on both sides of the counter. Each offer has a cost now
// and either a contract term, a position, or a call-back in the next term.
function more111(x,n,p,a,q){
 const has=k=>x.promises.includes(k),roll=draw(x.seed,14000+n);
 if(n===4&&roll<.47){
  if(x.apprentice)return q(7,'师傅只带最后一届','老师傅面前摆着两张工牌。学徒的工资少些，干满一年能考证。另一张是邻港拆机队的，今天就付路费。',
   a('work','接下旧工具箱','跟着师傅学维修，今年少挣些。带完这一届，他的客户也要找人接手。',{cash:-1,bank:-32},'tools111'),
   a('away','上船拆旧吊机','赶上这一批，先领安家费。对岸拆完了，活也就没了。',{cash:2,cap:-2},'ferry'),
   a('learn','去学电路设计',x.training?'学费全免，家里的日常开销还得自己出。':'自己交学费，想给新吊机设计配件。',{cash:-1},'bench'));
  return q(10,'家里只剩一把车钥匙','城南的工作要天不亮就出门。家里商量，车留给林川，还是卖掉换一笔学费？',
   a('learn','卖车上技校',x.training?'学费免了，卖车款能补贴家用。以后跨港得多倒一趟车。':'卖车抵一部分学费，以后跨港得多倒一趟车。',{cash:2},'noCar111'),
   a('work','留下车，接码头急单','要付油钱，招工时能赶上第一班。',{cash:1},'driver111'),
   a('away','和人拼车去对岸','凑钱买月票，靠邻港的活过渡。',{cash:-1},'ferry'));
 }
 if(n===5&&has('driver111'))return q(8,'副驾驶还空着','以前同班的师傅也没了活，问能不能搭车。工会想把几辆私家车凑成接驳队。',
  a('union','开车接送工友','一起签集体合同，保住夜班。油钱自己出一半。',{jobs:21,cash:-1,bank:-42},'rides111'),
  a('lead','自己竞聘带班','多拿一份出车津贴，同班的工友得另找工作。',{cash:2,bank:-48}),
  a('route','带大家改跑外运','车队能拿到外港订单，本港少了几位熟手。',{cash:1,jobs:-20},'ferry'));
 if(n===6&&(has('tools111')||x.union&&roll<.52))return q(9,has('tools111')?'师傅的最后一本通讯录':'夜班的维修单',has('tools111')?'老师傅把通讯录放在工具箱里，最上面是码头的电话。厂里肯出钱买下这批老客户。':'夜班保住了，维修却还是找外地人。工友们想联手接单，厂里也来找人谈买断。',
  a('repair','合伙接下整条维修线','先付设备押金。港企招标时，合作社可以提出按订单换股份。',{cash:-1,cap:2},'tender111'),
  a('bonus','把客户交给港企','公司付一笔签约金，今后接单得听厂里的。',{cash:2,bank:-70},'book111'),
  a('overtime','替师傅收尾，不接店','最后挣一笔工钱，往后也不用承担店租。',{cash:1}));
 if(n===7&&has('noCar111')&&roll<.72){
  const rent=a('rent','长租技校旁的旧公寓','离车站近，通勤方便，往后少一笔换乘费。',{cash:-1},'near111');
  const opts=[rent];
  if(x.cash>=x.price)opts.push(a('buy','买下远郊的小户型','免去租金，步行去车站要多花半小时。'));
  if(x.cash<x.price+3)opts.push(a('advance','借周转款，保住买房资格','手上能多留一点钱，四年后得连本带息还。'));
  return q(3,'卖车以后，最后一班车就很要紧','技校旁的老楼有房出租，能买得起的小户型却在郊外。',...opts);
 }
 if(n===8&&roll<.44&&x.law!==2)return q(12,'谁先拿到下一个泊位？','扩建批文只差一笔配套资金。船东愿意出钱，但要优先靠泊。银行想用一份本地招工保证换低息。',
  a('sell','让船东出资入股','让出表决权，换来新泊位。其他船只得排队。',{bank:-82,cap:5},'berth111'),
  a('loan','签下保岗贷款','少付利息，条件是明年不能把装卸整包外送。',{debt:-46,jobs:24,bank:-26},'hire'),
  a('save','暂借邻港设备','不借钱、不让股，先付租金。明年续租还得看对岸的脸色。',{bank:-76,cap:4},'lease111'));
 if(n===9&&has('tender111')){
  const bids=[a('local','让合作社集体入股','公司少付现金，周家让股。股份归合作社，林川少领现钱。',{bank:65,share:-3,cash:-3,cap:1},'patent'),
    a('in','自己开维修车间','多花设备款，技术和岗位留在港内。',{bank:-54,jobs:38},'stable')];
  if(!has('hire'))bids.push(a('out','把装卸和维修打包招标','扩容快，合作社没拿到订单。'+(x.union?'还得按合同付补偿。':'本地岗位减少。'),{bank:34,jobs:-30}));
  return q(9,'标书上有林川的签名','三年前，工人们把积蓄押在一条维修线上。今天他们递来另一份报价，愿意拿部分货款换股份。',...bids);
 }
 if(n===9&&has('book111')){
  const options=[a('in','重开厂里的夜间维修站','沿用老客户名单，省下招揽客户的开支，还要给夜班付工资。',{bank:74,jobs:12},'stable'),
   a('in','只留技术骨干，买新设备','压缩用工，花钱换运力和下一轮竞争的先机。',{bank:-50,jobs:-27,cap:4},'upgrade')];
  if(!has('hire'))options.push(a('out','把名单和业务一起转出去','回收一笔钱，撤掉本地维修班。'+(x.union?'按合同付补偿。':''),{bank:65,jobs:-21}));
  return q(13,'老客户在等一个电话','财务翻出了林川当年转让的客户名单。几家老船厂想续约，条件是半夜也叫得到人。',...options);
 }
 if(n===10&&(has('lease111')||has('berth111'))){
  const lease=has('lease111');
  return q(4,lease?'邻港来收设备了':'船东要插队',lease?'租来的设备今天到期。验收还没结束，谁去顶这个缺口？':'出资的船东要先卸货。其他客商等不到泊位，开出了违约账单。',
    a('rentgear',lease?'加价续租，再添浮吊':'另租浮吊，给其他船腾位','公司付一笔高价，能赶在验收前多卸货。',{bank:-78}),
    a('hire','把夜班交给本地班组','多开一班，工资要付好几年。',{bank:-53,jobs:24},'stable'),
    a('hold',lease?'退租，让船等':'赔钱保住原来的顺序','放弃临时设备，接受运力减少。',{cap:-4,bank:lease?0:-38}));
 }
 if(n===11&&x.union&&roll<.52)return q(15,'工会拿出了一份认购书','工人愿意自掏腰包认购新股，代价是一个董事席位。周家也可以把这笔钱花在下一轮自动化上。',
   a('workers','让员工出资入股','公司补进现金，周家进一步稀释股权。工会争取到保岗承诺。',{bank:203,share:-2},'stable'),
   a('reserve','留住表决权，先升级设备','不让股，多花改造费，下一轮竞争时更有把握。',{bank:-184},'upgrade'),
   a('reserve','先不签，保留周转金','暂不扩建，也不给工人新承诺。'));
 return p;
}

module.exports={MAJOR_SHARE16,isMajor16,linPrivateEquity,linExitValue,valuation4,bind,pilot,draw,stories7,offers111,question111,prosperity4,Ward82,sim:createKernel82(),judge,jointWin};

load["./core.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
const {draw}=require('./core.cjs');
const money=x=>Math.round(x*100)/100,clip=(x,l=0,h=1)=>Math.max(l,Math.min(x,h));
const sum=a=>a.reduce((x,v)=>x+v,0);
function assert(v,msg){if(!v)throw Error(msg)}
// One new ledger per city. All monetary values in 10,000 scenario currency units.
class Ledger{
 constructor(seed,kind,scenario='base',style=0){
  Object.assign(this,{seed,kind,scenario,style,modern:!kind.startsWith('old')&&!kind.startsWith('loan'),loan:!kind.startsWith('old'),protect:['trust','personal'].includes(kind),
   speed:scenario==='fast'?1.85:1,rival:scenario==='fast'?2.35:1,extraStake:0,rec:Array(101).fill(0),shenPre:0,zPre:0,extraZ:0,school:0,linSum:0,linEarly:0,govSum:0,eduSum:0,div:0,invest:0,asset:0,trail:[],trustRate:.045,board:'普通',units:Array(101).fill(kind==='personal'?12/101:0),sold:0,
   strain:Array(101).fill(0),moves:Array(101).fill(0),side:Array(101).fill(0),miss:Array(101).fill(0),homes:[],liquid:0,zero:0,trace:[],flag:'无',recovery:0,failYear:0,clear:0});
 }
 r(y,b=0,j=0){return draw(this.seed,15000000+20000*(y-2027)+b*128+j)}
 demand(y){return this.scenario==='slump'&&y>=2042&&y<=2049?-32:0}
 factor(apr,n){return apr===0?1/n:(apr/12)/(1-(1+apr/12)**(-n))}
 quote(p,r=.04,n=30){return money(12*this.factor(r,12*n)*p)}
 recast(f){f.mPay=this.factor(f.rate,f.months)*f.principal;f.cost=money(12*f.mPay)}
 originate(f,y,n=30,r=.04){
  f.rate=r;f.months=12*n;f.nextRate=y+10;f.start=y;this.recast(f)
 }
 service(f,y,defer=false){
  if(!f.principal||!f.months)return 0;
  if(y>=f.nextRate){
   const stress=this.scenario==='slump'&&y>=2042&&y<=2049?.03:0;
   f.rate=clip(.025+.03*this.r(y,1)+stress,.02,.09);
   this.recast(f);f.nextRate=y+10
  }
  if(defer)return money(f.principal*f.rate);
  const k=Math.min(12,f.months),r=f.rate/12;
  const factor=(1+r)**k;
  const after=f.principal*factor-f.mPay*(r?(factor-1)/r:k);
  const bill=money(k*f.mPay+(k===f.months?after:0));
  const old=f.principal;
  f.principal=k===f.months?0:Math.max(0,money(after));f.months-=k;
  assert(f.principal<=old+.01&&f.principal>=0&&bill>=0,'amortization');
  return bill
 }
 familyYear(j,f,y,job,pay){
  if(!this.modern)return;
  const moves=Number(Boolean(f.sale||f.board&&!this.boarded?.[j]));
  const hardship=Number(Boolean(f.cash<3||f.claim>0||f.board)), extra=+(hardship&&f.secure&&this.r(y,2,j)<.5);
  const commute=+(job.includes('外地')||job.includes('跨港'));
  this.side[j]+=extra;this.moves[j]+=moves;this.miss[j]+=hardship;
  this.strain[j]+=hardship*.5+extra*.45+moves*1.6+commute*.16+(!f.secure?.25:0);
  (this.boarded??=[])[j]=f.board;
 }
 effect(j){
  if(this.scenario==='noCare')return {work:0,loss:0};
  return {work:+(this.r(2052,3,j)<clip(.02+.032*this.miss[j]+.09*this.moves[j],0,.82)),loss:Math.min(.23,.012*this.strain[j])}
 }
 portfolio(y,ai){
  const u=this.r(y,11),v=this.r(y,12);
  return clip(.02+.038*ai+.30*(u-.5)+.12*(v-.5)+(this.scenario==='slump'&&y===2042?-.23:0)+(this.scenario==='poorMarket'?-.05:0),-.4,.32);
 }
 // Pool withdrawals use trailing holdings, not unrealised gains paid out twice.
 release(y,levy,div,stake,fund,bank,jobs,fams,ai,share){
  let fiscal=0,special=0,inject=0,owner=0;
  this.school=0;
  const pooled=this.scenario==='cashTrust'||this.scenario==='halfTrust';
  const trust=this.kind==='trust'||pooled,gov=this.kind==='gov';
  if(y===2037&&(trust||gov)&&stake>0){
   const urgent=fund<190||jobs<950;
   if(bank<320&&fund>210&&this.r(y,4)<.64){
    inject=75;fiscal-=inject;this.flag='增资';
   }else if(bank>390&&(urgent||this.r(y,5)<(this.style<2?.55:.24))){
    special=Math.min(150,Math.floor((bank-250)*.22));div+=special*stake/100;
    owner=special*share/100;this.flag='特别分红';
   }else this.flag='留存';
  }
  let pool=levy;
  if(pooled){div=levy*(this.scenario==='cashTrust'?1:.5);pool=levy-div}
  if(gov){this.school=y>=2039?money(div*(fund>150?.3:.1)):0;fiscal+=div-this.school}
  if(trust){
   if((y-2028)%3===0){
    let votes=0;const mood=(this.r(y,15)-.5)*.44;
    for(let j=0;j<101;j++){
     const v=fams.length===101?fams[j]:fams[j-3];
     const short=(v?.cash??10)<5||v?.board||v?.steady===false||v?.secure===false;
     if(this.r(y,7,j)<.30+.35*short+mood+.0006*(1000-jobs))votes++;
    }
    this.board=votes>50?'高分红':'积累';this.trustRate=votes>50?.061:.034;
   }
   const before=this.asset,profit=before*this.portfolio(y,ai);
   this.asset+=profit+div;
   this.trail.push(this.asset);if(this.trail.length>5)this.trail.shift();
   const spend=Math.min(this.asset,this.trustRate*sum(this.trail)/this.trail.length+(this.board==='高分红'?.46:.12)*div);
   this.school=!pooled&&y>=2039?Math.min(spend,money(spend*(this.board==='高分红'?.15:.31))):0;
   pool+=spend-this.school;this.asset-=spend;
   assert(Math.abs(before+profit+div-this.asset-spend)<1e-6&&this.asset>=-1e-8,'trust budget');
  }
  if(this.kind==='personal'){
   // 'units' track the full 12 percentage points as panel weights. Each sample
   // household owns only one parcel, fixed at issuance, even after the town grows.
   if(this.v26)this.parcel26??=101/Math.round(this.urban26.pop/2.5);
   pool=div*(this.parcel26??1)
  }
  // Balanced rounding to one hundredth of a unit. Remainder rotates yearly.
  if(this.v26&&trust)pool=pool*101/Math.round(this.urban26.pop/2.5);
  const per=pool/101,rot=((y+3)*43)%101;
  let acc=0;
  if(pool===0)this.rec.fill(0);
  else for(let z=0;z<101;z++){
   const j=(rot+z)%101, entitlement=this.kind==='personal'&&stake>0?pool*this.units[j]/stake:per;
   this.rec[j]=money(money(acc+entitlement)-money(acc));acc+=entitlement;
  }
  assert(Math.abs(sum(this.rec)-pool)<.00501,'citizen payment');
  if(this.v25)this.allocate25();if(this.v26&&trust&&this.move26.away)this.rec[1]=0;
  if(y<=2038){this.shenPre+=this.rec[0];this.zPre+=this.rec[2];this.linEarly+=this.rec[1]}
  else {this.linSum+=this.rec[1];this.govSum+=fiscal;this.eduSum+=this.school;this.div+=div;if(!pool)this.zero++}
  return {per,owner,fiscal,special,inject}
 }
 title(j,value){return this.units[j]*value/100*(this.parcel26??1)}
 wipe(){this.failYear=this.y;this.units.fill(0)}
 trade(fams,y,value){
  if(value<1||this.failYear)return;
  // Trade only the 12% block. Cash paid to sellers comes from buyers' deposits.
  const lot=value/100*(this.parcel26??1);
  let before=sum(fams.map(f=>f.cash));
  const bids=[];
  for(let i=0;i<101;i++){
   const f=fams[i];
   if(f.cash>10&&this.r(y,19,i)<.25+.3*(i===2))bids.push(i)
  }
  if(!bids.length)return;
  bids.sort((a,b)=>fams[b].cash*this.r(y,20,b)-fams[a].cash*this.r(y,20,a));
  let p=0;
  for(let i=0;i<101;i++){
   const f=fams[i];
   if(this.units[i]<.0001||f.cash>=7||this.r(y,17,i)>(f.cash<2||f.claim?.68:.075))continue;
   const buyer=bids[p++%bids.length],g=fams[buyer],price=lot*(f.cash<2?.78:.93);
   const vol=Math.min(this.units[i]*(f.cash<2?1:.5),(.14*(g.cash-6))/price);
   if(vol<=0||buyer===i)continue;
   const pay=money(vol*price);if(pay<=0)continue;
   if(this.sales23&&i<3&&y>=2039)this.sales23.push({y,j:i,buyer,before:f.cash,pay,remaining:(this.units[i]-vol)*(this.parcel26??1)});
   this.sold+=vol;if(y>2064){f.cash+=pay;g.cash-=pay}else{f.cash=money(f.cash+pay);g.cash=money(g.cash-pay)}this.units[buyer]+=vol;this.units[i]-=vol;
  }
  assert(Math.abs(sum(this.units)-12)<1e-7&&Math.abs(sum(fams.map(f=>f.cash))-before)<.016,'share trade')
 }
}
module.exports={Ledger,clip,money,sum,assert};


load["./finance.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
const core=require('./core.cjs'),{Ledger,sum,assert,clip,money}=require('./finance.cjs');
const {draw,stories7,offers111,valuation4}=core;
const staff16=require('./ownership16.cjs');
const names=['tax','cash','gov','trust','personal'];
const goals=[['赢得连任','经济增长','缩小差距','公共资产'],['买房安家','稳定职业','子女深造','创业跃迁'],['守住祖业','做大企业','财富自由','共同所有']];
function goalNames(version=14){
 const names=goals.map(v=>v.slice());
 if(version>=14)names[0][1]='发展经济';
 return names
}
function growth(version=14,late=false){
 return !late?[145,950,95]:version===13?[140,950,95]:[150,1000,105]
}
function metGrowth(version,late,cargo,jobs,spend){
 return growth(version,late).every((minimum,i)=>[cargo,jobs,spend][i]>=minimum)
}
const styleNames=['就业优先','公共投资','企业经营','合作创业','偏好冒险'];
function order(x,n,k){
 const emp=k===0,green=k===1,firm=k===2,founder=k===3,bet=k===4;
 switch(n){
 case 0:return ['mixed slow robot','mixed robot slow','robot mixed slow','slow mixed robot','robot slow mixed'][k];
 case 1:return ['crew school grant','school grant crew','crew grant school','school crew grant','grant crew school'][k];
 case 2:return ['housing yard market',x.fund<430?'market yard housing':'yard housing market','yard market housing','housing yard market','market yard housing'][k];
 case 3:return x.cap>=124?'wait private rail':x.cap>=115&&!green?'private rail wait':x.fund<180&&firm?'private wait rail':'rail private wait';
 case 4:return x.apprentice?'work learn away':x.training||founder?'learn work away':bet||x.auto===0?'away work learn':'work away learn';
 case 5:return emp||green?'union lead route':bet&&!x.skill?'route lead union':'lead route union';
 case 6:return founder||green&&x.skill||emp&&x.cash>x.price+4?'repair overtime bonus':x.cash<x.price+3?'bonus overtime repair':'overtime repair bonus';
 case 7:return x.cash>=x.price?'buy rent advance':(founder||firm)&&x.cash<x.price-4?'rent advance buy':'advance rent buy';
 case 8:return x.bank>=(firm?405:625)?'save loan sell':green&&x.bank<150?'sell loan save':'loan save sell';
 case 9:return x.coop&&!firm?'local in out':x.union||emp||green||founder?'in local out':'out in local';
 case 10:return x.cap>=165?'hold hire rentgear':x.cap>=(firm?154:159)||emp&&x.cap>=151?'hire rentgear hold':'rentgear hire hold';
 case 11:return x.share<=50&&x.share>46&&x.bank-x.debt>350?'buyback reserve workers':(emp||green)&&x.share>54&&x.bank-x.debt>=675?'workers reserve buyback':'reserve workers buyback';
 }
}

const routeBias=[
 [[1,1.3,1,.1],[.4,1.6,.1,1.5],[1.3,.15,1.7,.1],[.6,.7,.5,1.1],[.9,1.5,.4,.6]],
 [[1.45,1.3,.7,.05],[1.4,.7,1.5,.6],[.6,.6,1.5,.2],[.4,.4,1,1.7],[.3,.8,.2,1.75]],
 [[1.2,.9,.6,1.1],[.35,.8,1.2,1.1],[1,.8,1.25,1.5],[1.4,.4,.6,1.2],[1,1.45,.35,.95]]];
function mixAI(x,t,k,s){
 const v=routeBias[t][k].slice(),open=x.cash-x.price;
 if(t===0){v[2]+=.35*s;v[1]-=.22*s}
 if(t===1){v[0]+=(open>=-3?.88:-.45);v[1]+=.75*(!x.employed||x.secure===false);v[2]+=.42*x.training;v[3]+=.50*x.apprentice}
 if(t===2){v[0]+=(x.share>50?.78:x.share>=47?.06:-1.1);v[1]+=.6*(x.cap>=130);v[2]+=.4*(x.bank<240);v[3]+=.52*x.union+.35*x.coop+.32*s}
 return v
}
const pref=[
 [{mixed:.9,slow:.4,crew:1.1,housing:.65,yard:.4,private:.6,rail:.3},
 {robot:1.55,mixed:.55,school:.6,yard:1.2,private:.4,rail:1.15},
 {slow:.72,mixed:.7,grant:.7,crew:.65,housing:1.75,rail:.45},
 {mixed:.26,slow:.24,school:.46,crew:.45,market:1.27,yard:.55,private:.9}],
 [{work:.6,away:.35,lead:.4,union:.4,bonus:1.2,overtime:.63,buy:3.2,advance:2.5,rent:-1.15},
 {learn:1.27,union:1.55,lead:.38,overtime:.5,bonus:.8,rent:.82},
 {learn:.7,work:.42,union:.85,bonus:1.2,overtime:.58,rent:1.05},
 {learn:1.64,lead:1.04,route:.45,repair:3.6,rent:1.25}],
 [{sell:-1.3,loan:.7,save:.6,out:.68,hold:.55,workers:-.72,buyback:.85,reserve:.8},
 {sell:.54,loan:.48,out:1.5,rentgear:1.22,reserve:.76,buyback:.36},
 {sell:.8,save:.32,out:1.05,hold:.72,reserve:1.42},
 {sell:.19,in:1.2,local:2.25,hire:1.78,workers:3.4,out:-.58}]];
class City extends Ledger {
 constructor(seed,k){
  super(seed,'tax','base',k);
  Object.assign(this,{live13:true,employees:0,escrow:0,college:0,outside:0,capital:0,publicPayout:0,empPaid:0,shop:false,shopNet:0,
    payRoll:[],recorded:[],numSecure:0,goodShop:0,gains:[],nYears:0,sold13:0,bookCost:0,board: '普通'})
 }
 reserveYear(y){
  if(!this.capital)return 0;
  const before=this.capital,ret=money(before*this.portfolio(y,clip((y-2027)/32)));
  const pay=money(Math.max(0,ret)*.35);
  this.capital=money(before+ret-pay);this.publicPayout+=pay;
  assert(Math.abs(before+ret-this.capital-pay)<.01,'public budget');
  return pay
 }
 investYear(y){
  // Outside share buyer pays the family directly. Mark its diversified fund once per year.
  const fee=this.outside?this.outside*.004:0;
  const gain=money(this.outside*(.041+.26*(this.r(y,72)-.5)-(this.r(y,73)<.04?.22:0))-fee);
  this.outside=money(this.outside+gain);this.gains.push(gain);
  assert(this.outside>=0,'portfolio');
 }
 payWorkers(per,late){
  // Only actual distributions from the employee trust belong in the income test.
  // Member 0 (Lin) is a protagonist outside the fixed household survey.
  if(this.v27){this.div27=0;if(!late)this.payRoll.push(0)}
  if(!this.employees)return;
  const value=money(this.employees*per),num=this.members.length;let sent=0;
  for(let i=0;i<num;i++){
   const j=this.members[i],amt=money(value*(i+1)/num)-sent;sent=money(sent+amt);this.rec[j]=money(this.rec[j]+amt)
  }
  assert(Math.abs(value-sent)<1e-6,'dividend flow');this.empPaid+=sent;
  if(this.v27){
   this.div27=money(sent-money(value/num))/this.ports;
   if(!late)this.payRoll[this.payRoll.length-1]=this.div27;
  }
 }
 shopYear(y,o,x,L,job,launch,merged){
  if(launch||!this.shop)return 0;
  const local=o.track[9]==='local'&&!x.failed;
  const recent=this.biz18?.shop5||[];
  const pressure=this.risk18?(.004+.012*(x.cargo<110)+.019*(y>=2047&&!local)+.08*(recent.length>=2&&recent.slice(-2).every(a=>a<0))):0;
  if(this.r(y,76)<pressure+.019+.019*(!local)+.038*(!x.renew)+.05*!!L.claim){this.shop=false;this.shopClosed=y;return 0}
  // External repair contracts. The local port contract is already included in the wage.
  const gross=.91+.60*!!x.skill+.28*local-.63*(!x.renew)-.40*(x.jobs<900)+2.25*(this.r(y,75)-.5);
  const net=money(gross-1.10-(this.risk18?(.04+.08*(!local)+.06*(y>2047)+(this.r(y,90)<.105?.88:0)):0));
  this.shopNet+=net;
  if(net>0)this.goodShop++;
  return net
 }
 record(y,l,x,job,homes,launch,venture,merged,liShare){
  this.numSecure+=+job.secure;
  let pay=0;for(const h of homes)if(h.port)pay+=h.pay;
  const entry={secure:+job.secure,pay:job.pay,profit:x.profit,wage:pay/this.ports};
  if(this.v27)Object.assign(entry,{y,div:this.div27,pool:this.pool27,paid:this.total27,linBonus:this.lin27,bonus:(this.total27-this.lin27)/this.ports});
  this.recorded.push(entry);
 }
}
Object.assign(City.prototype,require('./social25.cjs'),require('./metro26.cjs'));
function distribution(a){
 const z=a.map(v=>Math.max(0,v)).sort((a,b)=>a-b);
 return {low:sum(z.slice(0,40))/40,part:sum(z.slice(0,40))/Math.max(.001,sum(z))}
}
function publicAssets(b,share,value,debt){
 return money(b.capital+(b.kind==='trust'?b.asset:0)+(['trust','gov'].includes(b.kind)?share*value/100:0)-Math.max(0,-debt))
}
function run(i,opt={}){
 const seed=(opt.origin??41000000)+i,k=i%5,u=j=>draw(seed,13000000+j);
 const temp=.61+.42*u(0),house=.18+.68*u(1),prud=u(2),social=1.6*u(3)-.8;
 let B=new City(seed,k);B.v14=opt.version!==13;B.v15=opt.version>=15;B.v16=opt.version>=16;B.v17=opt.version>=17;B.v18=opt.version>=18;B.v19=opt.version>=19;B.v20=opt.version>=20;B.v21=opt.version>=21;B.v22=opt.version>=22;B.v23=opt.version>=23;B.v24=opt.version>=24;B.v27=opt.version>=27;B.v26=opt.version>=26;if(B.v26)B.start26(opt);B.v25=opt.version>=25;if(B.v25)B.init25(opt);B.linFinance=-1;B.staffLog=[];core.bind(B);opt.bind?.(B);
 const target=[],moves=[],extra=[],books=[];B.targets=target;
 const pick=(a,at)=>{let win=-Infinity,z=-1;a.forEach((v,j)=>{const s=v-temp*Math.log(-Math.log(Math.max(.0000001,u(400+at*10+j))));if(s>win){win=s;z=j}});return z};
 function select(mode,x,t,labels,scores,key,desc=''){
  const recommended=pick(scores,key);
  if(B.v14)labels=({family:['保留周家现有的股份','卖掉公司 8% 的股份','卖掉公司 15% 的股份','把公司 6% 的股份送给员工'],reserve:['留着这笔钱，明年再用','拿出 160 万元设立公共基金'],mandate:t===2?['不提供个人担保','替公司担保 30 万元','替公司担保 120 万元','家里有 38 万元才担保 30 万元']:labels})[mode]||labels;
  const chosen=opt.action?opt.action({mode,term:t,year:2027+x.track.length-(mode==='staff'?1:0),labels,scores:scores.map(Number.isFinite),recommended,desc,x,goals:target.slice()}):recommended;
  assert(Number.isInteger(chosen)&&Number.isFinite(scores[chosen]),'action '+mode);
  return chosen
 }
 let beforeZ,beforeFirm,baseIncome;
 B.open13=(x,n,t)=>{
  if(n%4===0){
   const rec=pick(mixAI(x,t,k,social),55+t);
   const v=opt.choose?opt.choose({term:t,year:2027+n,labels:goalNames(opt.version)[t],x,prior:target.slice(),recommended:rec}):opt.goals?opt.goals[t]:rec;
   assert(Number.isInteger(v)&&v>=0&&v<4&&t===target.length,'goal');
   target.push(v);books.push([x.fund,x.bank,x.share,x.cash,x.jobs,x.cap]);
   if(!t){
    B.members=[1,...x.ward.filter(h=>h.port).map(h=>h.id+2)];B.ports=B.members.length-1;
   }
  }
  const g=opt.neutral?4:target[t];
  if(n===2){
    const a=select('reserve',x,t,['保留财政现金','投入160万设立公共基金'],[.82+prud+.95*(x.fund<600),.17+1.93*(g===3)+.26*social],60);
    if(a){x={...x,fund:x.fund-160};B.capital=160}
    extra.push(a)
  }
  if(n===7&&B.v20&&x.coop){
   const tech=!B.shopOnly,spare=x.cash-(x.loan||0),safe=+(spare>12),tight=+(spare<6||!!x.lin.claim),cert=+!!x.skill;
   // Same personality, aspirations and 2034 information as all other decisions. No use of future draws.
   const scores=[
    .24+1.06*prud+.70*safe+.32*!tech-.67*tight+.30*(g===0),
    .15+.74*tech+.78*tight+.27*(g===2)+.32*social+.32*(k===1)-.37*safe,
    .59+.40*cert+.54*!tech+.48*(k===2)+.19*prud-.24*tight,
    .11+.54*tech+.77*(k===4)+.48*(k===3)+.36*(g===3)+.29*x.secure-1.10*prud-.54*tight
   ];
   // Same noisy choice, using only what this household knows when it signs.
   if(B.v21&&!opt.fixedTaste21){
    scores[1]+=.08+.12*tech+.10*!cert+.07*(k===3);
    if(!tech)scores[3]-=.10+.25*prud+.10*tight;
   }
   B.linFinance=select('finance20',x,1,['用自己的钱','找人入股','用公司设备抵押','林川签个人担保'],scores,74);
  }
  if(n===5||n===7){
   const early=n===5,valid=cost=>x.cash>=cost+.5&&!x.lin.claim&&!x.lin.board;
   const tight=+(x.cash<x.price+4);
   const a=early?select('prep',x,t,['照常接活','少接零活，办互助书屋','和工友合办小工坊'],
     [.82+.64*prud+.65*tight,valid(1.5)?.22+2.55*(g===2)+.18*social:-Infinity,valid(.6)?.32+.52*(g===1||g===3)+.36*(x.training||x.apprentice):-Infinity],63):
     select('education',x,t,['留钱买房或应急','存教育金，也买辅导课','只买辅导课','只存教育金'],
     [.87+.5*prud+.99*tight,valid(5)?.12+3.1*(g===2)+.18*social:-Infinity,valid(1)?.13+1.50*(g===2)+.29*tight:-Infinity,valid(4)?.06+.84*(g===2)+.52*prud:-Infinity],61);
   const fee=(early?[0,1.5,.6]:[0,5,1,4])[a];
   if(early)B.prep=a;
   else {B.training13=a;B.college=(a===1||a===3)?4:0;B.tutoring=a===1||a===2;extra.push(a)}
   if(fee)x={...x,cash:money(x.cash-fee),lin:{...x.lin,cash:money(x.lin.cash-fee)}};
  }
  if(n===8){
   beforeFirm=valuation4(x).firm;beforeZ=beforeFirm*x.share/100+x.eco.zhouDiv+B.zPre;
   baseIncome=sum(x.ward.filter(h=>h.port).map(h=>h.pay))/B.ports;
   if(B.v27){
    const pre=B.log13.filter(a=>!a.v&&a.year>=2030&&a.year<=2034);
    assert(pre.length===5,'worker reference period');
    baseIncome=B.base27=sum(pre.map(a=>sum(a.s.ward.filter(h=>h.port).map(h=>h.pay))))/(5*B.ports);
   }
   const a=select('family',x,t,['保留家族股份','折价转售8个百分点','折价转售15个百分点','让出6个百分点设员工持股会'],
    [1.32+prud*.3+.8*(g===0),.15+1.51*(g===2),-.45+3.20*(g===2)+.23*(k===4),-.32+2.49*(g===3)+.34*social],62);
   const share=[0,8,15,6][a],price=money(share*.01*beforeFirm*(a===1?.92:a===2?.84:0));
   B.sold13=share;B.outside=price;B.bookCost=price;
   if(a===3){B.employees=share;if(B.v16)staff16.record(B,2035,'gift',0,share)}
   x={...x,share:x.share-share};
   assert(x.share>=0&&x.share<=56&&price<=beforeFirm*share/100+.01,'secondary trade');
   extra.push(a)
  }
  if(n>=8){B.investYear(n+2027)}
  return x
 };
 B.staffBallot=x=>{
  const common=!opt.neutral&&target[2]===3,protect=!opt.neutral&&target[2]===0;
  const need=B.employees<4,thin=x.bank<380;
  const a=select('staff',x,2,['保留现有股份','周家无偿转给员工 4% 的股份',B.v27?'先送 2%，再用利润买股或发奖金':'先送 2%，以后用利润帮员工买股'],
    [1.32+prud+1.20*protect-1.6*(common&&need)+.55*!need,
     -.15+1.95*(need&&common)+.28*social+.50*thin-.66*!need-.60*protect,
     .06+1.67*common+.53*social-.75*thin-.42*(B.employees>=6)-.48*protect],66);
  B.staffPlan=a;
  const gift=[0,4,2][a],before=B.employees;
  B.employees+=gift;B.sold13+=gift;
  staff16.record(B,2038,a===2?'pact':'gift',before,B.employees);
  assert(x.share>=gift,'not enough stock');
  return {...x,share:x.share-gift};
 };
 function decide(mode,x,t){
  const n=x.track.length,lin=x.cash,head=x.bank-x.debt,g=opt.neutral?4:target[t];
  if(mode==='handoff')return 3;
  if(mode==='result'){opt.navigation?.({mode,x,term:t,labels:['继续'],scores:[true]});return 2}
  const ask=(labels,s,key,description)=>select(mode,x,t,labels,s,key,description);
  if(mode==='law'){
   const base=[[.1,1.35,.35,.95,.1],[.2,.7,.85,1.42,.4],[1.5,.1,.35,.16,.3],[.58,.3,.2,.6,1.4],[.88,.75,.2,.2,1.05]][k];
   const risk=+(x.fund<600),lay=+(x.jobs<900);
   const aim=[[.25,.78,.44,.21,.3],[1.24,.12,.87,.33,.2],[-.3,1.82,.33,.55,.92],[-1,-1,2.1,2.7,-.85],[0,0,0,0,0]][g];
   const j=opt.law25??ask(['低企业税','市民分红','市政府持股','居民信托','股份分到户'],base.map((v,j)=>v*.67+aim[j]+(j===0?.35*risk-social*.4:j===1?.6*lay+social*.5:-.55*risk+.18*social)),25);
   B.kind=names[j];B.protect=j>=3;if(j===4)B.units.fill(12/101);return j<2?j:2
  }
  if(mode==='hearing')return ask(['市财政给银行增资','银行股东补钱','请外地机构入股'],[.8*social+Number(x.fund>450)+.4*(g===2),.54+prud+.3*(g===3),.85-social*.24+.42*(x.fund<300)+.48*(g===1)],27);
  if(mode==='mandate'){
   if(t===1){
    const liquid=lin-x.loan;
    const weights={save:.7+prud+.55*x.secure+.78*(g===2),cross:.15+.8*x.skill+.8*(x.jobs<1000)+.7*(k===4)-.75*x.coop+.43*(g===1),
     pay:.1+1.5*(liquid>=9)+.55*prud+.68*(g===0),defer:.3+1.2*(liquid<=3)+.7*!x.secure+.36*(g===0),pool:.25+.75*x.union+.8*!x.secure+.45*(k<2)+social+.84*(g===1)};
    const menu=offers111(x);return ask(menu.map(o=>o.title),menu.map(q=>weights[q.id]),28)
   }
   return ask(['不提供个人担保','担保30万','担保120万','现金达到38万才担保30万'],[1.5*prud+.65*(head>620)+.65*(g===2),.7+.55*(head<420)+.4*(g===0),.18+1.2*(k===4)+.48*(head<200)-prud+.8*(g===1),.85+.58*prud+.5*(g===3)],29);
  }
  if(mode==='vote'){
    if(!t)return ask(['按原预算竞选','优先就业','推动培训'],[1.8*(x.fund<350)+.4+.55*(g===3),.65+social+1.3*(x.jobs<965)+.65*(g===0),.74+.68*(x.bank>350)+.45*(k===1)+.52*(g===2)],26);
    const preference=t===1?(+x.secure-.5)+.78*social+.56*x.union+.24*(lin>4)+.35*(k===0)+.29*(g===1):.55*social-.75*(k===2)-.82*(head<450)+.32*x.union+.51*(g===3);
    return ask(['港湾党','新航党'],[preference,-preference],30+t)
  }
  const page=stories7(x,n),opts=page.choices,order0=order(x,n,k).split(' ');
  return ask(opts.map(q=>q.title),opts.map(q=>{
   const id=q.id,rank=order0.indexOf(id);
   let v=[1.10,.48,0][rank]??.22;
   v+=pref[t][g]?.[id]||0;
   if(['union','school','crew','in','workers','mixed','housing'].includes(id))v+=social*.66;
   if(id==='buy'||id==='advance')v+=1.4*(house-.45)-prud*(id==='advance'?.84:.12);
   if(id==='rent')v+=.7*(x.cash<x.price+3)+prud*(1-house);
   if(id==='route'||id==='away')v+=.42*(x.jobs<920);
   if(id==='buyback')v+=.81*(x.share<=50)-.72*(head<540)+1.85*(g===0&&x.share<=50&&x.share>=44);
   if(id==='loan')v+=1.1*(x.bank<300);
   if(id==='hold'&&x.cap<165)v-=1.5;
   if(id==='rentgear'&&x.cap<155)v+=.85;
   if(id==='repair'){
    v+=.62*(k===3)-.44*(lin<x.price);
    // Split the original preference for joining the shop between two strategies.
    if(B.v16){const grow=clip(.32+.20*!!x.skill+.18*(k>=3)+.12*(g===3)-.17*prud,.10,.9);
     v+=temp*Math.log(q.shop16?1-grow:grow)}
   }
   if(id==='save'&&x.bank<140)v-=.85;
   if(id==='work'&&x.apprentice)v+=1.12*(g===3||g===1);
   if(id==='private'&&x.cap<112)v-=.93;
   if(q.block)return -Infinity;return v
  }),n,page.title)
 }
 const h=core.pilot(Array(24),7,seed,111,(mode,x,t)=>{const v=decide(mode,x,t);moves.push(v);return v});
 h.code='LAB13-'+seed.toString(36)+'-'+moves.join('');
 const o=core.Ward82.pack(h);o.zhou0=core.prosperity4(h).rows[2].after;
 const s=h.s,firm41=valuation4(s).firm,active=h.log.filter(a=>!a.v),income41=sum(o.citizens.filter(h=>h.port).map(h=>h.pay))/B.ports;
 // The three protagonists are part of the same population. o.open already includes personal shares.
 const p=core.prosperity4(h);
 p.rows[1].after=money(o.open+B.college);p.rows[2].after=money(o.zhou0+B.outside);
 const wealth41=[...p.rows.map(r=>r.after),...o.citizens.map((h,a)=>h.cash-h.f.claim+(h.f.owner?o.home-h.f.principal:0)+B.title(a+3,firm41))];
 assert(o.starts.length===101&&wealth41.length===101,'population');
 const d0=distribution(o.starts),d1=distribution(wealth41);
 const p41=publicAssets(B,s.eco.publicShare,firm41,s.fund);
 const family41=o.zhou0+B.outside,invested41=B.outside,emp41=B.employees;
 const wage38=B.v27?sum(active.slice(-2).map(a=>sum(a.s.ward.filter(h=>h.port).map(h=>h.pay))))/(2*B.ports):income41;
 const div38=B.v27?sum(B.payRoll.slice(-2))/2:0;
 if(B.v27)assert(B.payRoll.length===4,'employee dividend history');
 const secured41=active.slice(-4).filter(z=>z.s.flow.secure).length;
 const lab41={cash:o.cash,net:o.open+B.college,profit:s.eco.profit,debt:s.debt,owner:o.owned,claim:s.lin.claim,bridge:s.loan,stable:s.flow.secure,secureYears:secured41,college:B.college};
 B.shop=!!o.coop;
 const publicHistory={...B};
 delete publicHistory.staffBallot;delete publicHistory.open13;delete publicHistory.log13;
 const captured=opt.prepare?JSON.parse(JSON.stringify(publicHistory)):null;
 // Every simulated year mutates the arrays. Keep the 2038 snapshot private.
 const arrays=captured?Object.keys(captured).filter(k=>Array.isArray(captured[k])):[];
 const settle=(tail=seed,detail=!!opt.detail,options={})=>{
 if(captured){
  B=Object.assign(Object.create(City.prototype),captured);
  for(const name of arrays)B[name]=captured[name].slice();
 }
 if(B.v26){
   B.move26={...B.move26,events:[]};B.detail26=detail;B.migration26=options.migration26??B.migration26;
   B.pace26=options.pace23??B.pace26;
 }
 B.end18=B.v18?(options.until||2064):2058;B.risk18=B.v18&&!options.oldBusiness; B.life18=B.v18&&!options.oldLife;
 B.biz18={shop5:[],profit5:[],tot:0,calls:0,time:0,clear:0,guarantee:0,payout:0,outlay:0,called:0,exit:0};
 if(B.v22&&(detail||options.album23))B.sales23=[];
 B.seed=tail;core.bind(B);
 if(B.v20&&o.coop){
  if(options.experiment20!==undefined)B.linFinance=options.experiment20;
  assert([0,1,2,3].includes(B.linFinance),'finance');
 }
 if(B.v27){const {winner,roles}=s.votes.at(-1); options={...options,terms28:{mode:'auto',budget:'long',winner,roles}}}
 const r=core.sim(o,'E',tail,{...options,detail,all:!opt.leadOnly,initialSeed:seed});
 assert(B.homes.length===101,'closing population');
 const y=r.youth,kid=y.children[1],e=r.end12;
 e.shopClosed=B.shopClosed||0;
 e.ventureState=!o.coop?'none':e.merged?(e.liShare>0?'merged':'exited'):
   e.linSold?'sold':e.linClosed?'failed':e.launch?'operating':B.shop?'shop':'closed';
 const d2=distribution(B.homes.map(f=>f.family));
 const p61=publicAssets(B,e.public,e.firm,e.fund),last=B.recorded.slice(-5);
 const meanWage=sum(last.map(a=>a.wage))/5;
 const elected=+(s.votes[0].winner===0);
 const boss41=firm41*s.share/100,boss61=e.firm*e.share/100;
 const raw={i,k,seed,combo:16*target[0]+4*target[1]+target[2],m:target[0],l:target[1],z:target[2],law:B.kind,
   actions:moves.map(x=>'ABCD'[x]).join(''),budget:extra[0],prep:B.prep,study:extra[1],deal:extra[2],plan:o.plan111.id,guarantee:o.creditPlan,
   reelected:elected,city41:+(!s.civic.stage&&s.jobs>=1000&&o.cargo>88&&s.fund>=0),city:r.healthy,
   mDebt:r.municipal,firm:r.firm,lBust:r.lb,zBust:r.zb,loss:r.lsale,uni:+(kid.degree>=2),lTop:+(kid.to>81),zTop:+(y.children[2].to>81),stillPoor:y.bottom/20,up:y.leap/20,
   asset0:d0.part,asset41:d1.part,asset61:d2.part,poor0:d0.low,poor41:d1.low,poor61:d2.low,
   jobs41:s.jobs,jobs:e.jobs,cargo41:o.cargo,cargo:e.port,gov41:s.fund,gov:e.fund,public41:p41,public61:p61,spend:e.spend,
   zStart:beforeZ,openingFirm:beforeFirm,firm41,firm61:e.firm,z41:family41,z61:y.children[2].family,boss41,boss61,
   emp41,emp61:B.employees,staff:B.staffPlan??-1,shopOnly:+!!B.shopOnly,divEmp:B.empPaid,out41:invested41,out61:B.outside,wage0:baseIncome,wage41:wage38,wage61:meanWage,
   l41:lab41.net,l61:kid.family,cash41:lab41.cash,cash61:r.linCash,own41:o.owned,own61:y.owned,stable:r.lin3,secure:B.numSecure,coop:+!!o.coop,launch:+!!e.launch,major:r.major,control:+(e.share>50),auto:s.auto,union:+s.union,outsource:+(o.track[9]==='out'),old41:o.win,oldBoth:r.joint,complaints:r.district.ever/98};
 if(B.v18)Object.assign(raw,require('./generation18.cjs').metrics(B,r,kid,!!o.coop),{year18:B.end18,rank18:kid.familyRank});
 if(B.firm19)Object.assign(raw,require('./enterprise19.cjs').metrics(B.firm19,r));
 if(B.v20)raw.funding=B.linFinance;
 if(B.v26){
   const q=B.move26,a=B.path26.at(-1);
   Object.assign(raw,{left:+!!q.first,away:+q.away,returned:+!!q.back,blocked:+!!q.blocked,commuter:+(q.commute>0),commuteYears:q.commute,firstLeave:q.first,yearsAway:q.awayYears,
     linUp:+(kid.from<=20&&kid.familyRank>81),pop26:a.pop,gdp26:a.gdp,emp26:a.employed,gap26:a.u,div26:a.per,surplus26:+(e.fund>=0),inRed:+(a.margin<0),distress26:+!!r.town.first});
 }
 if(B.v27){
   const div61=sum(last.map(a=>a.div))/5;
   Object.assign(raw,{div38,div61,income41:wage38+div38,income61:meanWage+div61,
     bonus27:sum(last.map(a=>a.bonus))/5,totalBonus27:money(sum(B.recorded.map(a=>a.paid)))});
 }
 const receipt=detail?[]:null;
 const scores=score({raw,r,B,lab41,last,s,o,e,kid},receipt);
 const row={...raw,...scores};
 assert(Object.values(row).every(v=>typeof v==='string'||Number.isFinite(v)),'bad field '+Object.entries(row).filter(([a,b])=>typeof b!=='string'&&!Number.isFinite(b)));
 assert(s.share+emp41+o.publicShare<=100.001&&e.share+B.employees+e.public+e.liShare<=100.001,'shares');
 return opt.inspect?{row,h,o,r,B,books,p,wealth41,receipt}:row
 };
 return opt.prepare?settle:settle()
}

// Both the summaries and the simulation use these conditions. Only a playable
// ending retains an itemised receipt. A failed 2038 milestone never vetoes 2058.
function score({raw:a,r,B,lab41:f,last,s,o,e,kid},receipt){
 const oldZ=money(o.before[2]);
 function audit(late){
  const flags=Array(12).fill(true),groups=receipt?(receipt[late?1:0]=flags.map(()=>[])):null;
  const check=(id,key,pass,now,need)=>{
   if(!pass)flags[id]=false;
   if(groups)groups[id].push({key,pass:!!pass,now,need})
  };
  const min=(id,key,v,limit)=>check(id,key,v>=limit,v,limit);
  const choice=(id,key,v)=>check(id,key,v);
  const [cargo,jobs,spend]=growth(B.v14?14:13,late);
  const workforce=late?e.jobs:s.jobs,family=late?a.z61:a.z41,cash=late?e.bank:s.bank;
  choice(0,'election',a.reelected);
  min(1,'cargo',late?e.port:a.cargo41,cargo);
  min(1,'jobs',workforce,jobs);
  min(1,'spend',late?e.spend:s.eco.spend,spend);
  const share=late?a.asset61:a.asset41,mean=late?a.poor61:a.poor41;
  check(2,'portion',share>=a.asset0+(late?.04:.02),100*(share-a.asset0),late?4:2);
  check(2,'average',mean>a.poor0,mean,a.poor0);
  min(3,'public',late?a.public61:a.public41,late?360:240);
  choice(3,'budget',!(late?r.town.stage:s.civic.stage));
  // Household safety is shared by housing, career and entrepreneurship.
  for(const id of [4,5,7]){
   min(id,'reserve',late?r.linCash:f.cash,3);
   choice(id,'board',!(late?e.linBoard:s.lin.board));
  }
  for(const id of [4,5,6,7]){
   if(!late||id!==6)check(id,'claim',!(late?r.linOwed:f.claim),late?r.linOwed:f.claim,0);
   if(!late)check(id,'bridge',!f.bridge,f.bridge,0)
  }
  choice(4,'home',late?e.linOwner:f.owner);
  choice(5,'work',late?e.linSecure:f.stable);
  min(5,'steady',late?B.numSecure:f.secureYears,late?(B.end18===2064?20:15):3);
  if(late)min(5,'independent',e.linGood,3);
  if(late)check(6,'degree',kid.degree>=2,kid.degree,kid.school);
  else min(6,'education',f.cash+f.college,11);
  choice(7,'coop',o.coop);
  min(7,late?'joint':'wealth',late?a.l61:f.net,late?50:10);
  if(late&&o.coop&&B.risk18){choice(7,'operating18',a.success);choice(7,'mobility18',a.up18)}else if(late&&o.coop){
   // The paths are alternatives. Report the path the business actually took.
   if(e.merged)check(7,'merger',e.liShare>0,e.liShare,0);
   else if(e.linClosed||e.linSold)choice(7,e.ventureState,false);
   else if(e.launch)min(7,'venture',e.venture,12);
   else if(B.shop)min(7,'shop',B.shopNet,4);
   else choice(7,'closed',false);
  }
  const holding=late?e.share:s.share;
  check(8,'control',holding>50,holding,50);
  min(8,'bank',cash,600);
  if(!late)check(8,'loan',!s.debt,s.debt,0);
  min(9,'value',late?e.firm:a.firm41,(late?1.75:1.35)*a.openingFirm);
  min(9,'shares',late?a.boss61:a.boss41,(late?1.4:1.2)*a.zStart);
  min(10,'passive',(late?a.out61:a.out41)*.035,12);
  min(10,'wealth',family,(late?1.25:1.10)*a.zStart);
  min(11,'employees',late?a.emp61:a.emp41,4);
  min(11,'jobs',workforce,1000);
  if(B.v27){
   const inc=late?a.income61:a.income41,w=late?a.wage61:a.wage41;
   check(11,'workerIncome',inc+1e-9>=a.wage0,inc,a.wage0);
   check(11,'laborFloor',w+1e-9>=.95*a.wage0,w,.95*a.wage0);
  }else min(11,'wage',late?a.wage61:a.wage41,a.wage0);
  min(11,'wealth',family,oldZ);
  for(const id of [9,11])min(id,'bank',cash,0);
  if(late){
   const profitYears=last.filter(x=>x.profit>0).length;
   for(const id of [8,9,11]){
    choice(id,'solvent',!r.firm);
    min(id,'profit',profitYears,3);
   }
   for(const id of [8,10])choice(id,'default',!r.zb)
  }
  return flags;
 }
 const flags41=audit(false),flags61=audit(true);
 const mask=q=>q.reduce((v,b,j)=>v+(b?1<<j:0),0);
 const calc=q=>[a.m,4+a.l,8+a.z].map(j=>+!!q[j]);
 const [may41,lin41,zhou41]=calc(flags41),[may,lin,zhou]=calc(flags61);
 const all41=may41*lin41*zhou41,all61=may*lin*zhou;
 return {flags41:mask(flags41),flags61:mask(flags61),may41,lin41,zhou41,may,lin,zhou,all41,all61,win:all61*a.city,win41:all41*a.city41,both:all61*a.city*all41*a.city41}
}
module.exports={run,goals,styleNames,goalNames,growth,metGrowth};


load["./v13.cjs"]=module.exports})();
(()=>{const module={exports:{}},require=k=>load[k];
'use strict';
const model=require('./v13.cjs'),core=require('./core.cjs');
function encode(moves,seed,version=14){
 if(version>=20){if(![30,31].includes(moves.length))throw Error("length");}
 else if(moves.length===(version>=16?29:28))moves=moves.concat(0);
 if(version<20&&moves.length!==(version>=16?30:29))throw Error('length');
 const seq=moves.map(j=>'ABCDE'[j]).join('');
 return 'BX'+version+'-'+seed.toString(36).toUpperCase()+'-'+[seq.slice(0,10),seq.slice(10,20),seq.slice(20)].join('-')
}
function decode(s){
 const code=s.trim().toUpperCase(),match=/^BX(?:1[3456789]|20|21|22|23|24|25|26|27)-([0-9A-Z]{1,7})-([A-E]{10})-([A-E]{10})-([A-E]{9,11})$/.exec(code);
 if(!match)throw Error('format');
 const live=Number(code.slice(2,4)),seed=parseInt(match[1],36),moves=match.slice(2).join('').split('').map(v=>'ABCDE'.indexOf(v));
 if((live>=20?![30,31].includes(moves.length):moves.length!==(live>=16?30:29))||seed>4294967295||encode(moves,seed,live)!==code)throw Error('seed');
 return {seed,moves,live,edition:7};
}
function play(seed,moves,version=14){
 if(![13,14,15,16,17,18,19,20,21,22,23,24,25,26,27].includes(version))throw Error('version');
 if(!Array.isArray(moves)||moves.length>(version>=20?31:version>=16?30:29)||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('invalid input');
 let idx=0,B;
 const choices=[],stop={};
 function input(q){
  if(idx===moves.length)throw {...stop,halt:stop,q};
  const v=moves[idx++];
  if(!Number.isInteger(v)||v<0||v>=q.labels.length||q.scores&&!q.scores[v])throw Error('invalid '+q.mode);
  choices.push({mode:q.mode,t:q.term,year:q.year,v,label:q.labels[v]});return v
 }
 try{
  const settle=model.run(seed,{version,origin:0,detail:true,inspect:true,prepare:true,leadOnly:true,bind:b=>B=b,
    choose:q=>input({...q,mode:'goal'}),action:input,navigation:input});
  if(idx!==moves.length)throw Error('invalid length');
  const z=settle(seed,true),code=encode(moves,seed,version);
  z.h.code=z.o.code=code;z.h.moves=moves;
  return {...z.h,version,choices,z,goals:B.targets,B,settle,code,seed};
 }catch(e){
  if(e?.halt!==stop)throw e;
  const q=e.q;
  return {version,s:q.x,log:B.log13,goals:B.targets,mode:q.mode,term:q.term,q,B,moves,choices,seed}
 }
}
function replay(s){const {seed,moves,live}=decode(s);const h=play(seed,moves,live);if(!h.z)throw Error("incomplete");return h}
module.exports={...model,core,play,decode,encode,replay,north:NorthJobs};


load["./player.cjs"]=module.exports})();
return load["./player.cjs"]})();
if(typeof module==='object')module.exports=BX13;
