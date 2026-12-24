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
  const u=h.s+1200+32*n,r=k=>draw(x.seed,u+k),e=x.eco,year=n+2030;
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
  const surplus=pay-cost+e.per+bonus-bill-.06*Math.min(15,Math.max(0,-cash));
  cash=cent(cash+(n<8?.36*surplus:surplus)-(n===11&&bridge?bridge+1:0));
  const fresh=n%4===0;
  const loss=(fresh?0:h.loss)+Number(!steady),per=cent((fresh?0:h.per)+e.per),turns=fresh?0:h.changes;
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
    if(h.f.badLast>=2030+t*4)add('这一届家里办了破产',-.8*inc);
    if(x.civic.stage)add(x.civic.stage===2?'市政府还不上债，财政预算被接管':'市政府重组债务，社区服务缩减',-inc*.55*w);
    if(x.civic.quality<77&&poor)add('夜班公交减班，通勤变贵',-.48*inc);
    if(x.civic.foreign&&t&&h.bridge===0&&!owner)add('外地总行提高房贷门槛',-.17*inc);
  }
  if(h.loss)add(x.track[9]==='out'&&h.pressure>.22?'外包后工作时有时无':x.auto===0&&exposed?'用上机器后，不是每天都有活干':'这几年工作不太稳定',-inc*Math.min(1.24,h.loss*.37*w));
  else add('过去四年工作一直很稳定',.27*w*inc);
  if(h.steady&&!h.began)add('又有了稳定工作',.46*inc);
  if(h.study>=2030+t*4)add('这一届考到了技术证',.58*inc);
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
  const r={code:h.code,tail:x.seed,law:x.law,win:+jointWin(x,base),active:+x.votes.every(v=>v.winner===0),s0,before,
   owned:+(x.house==='自住房'),mort:linBalance7(x).mortgage,old40:linBalance7(s40).worth,open:base.rows[1].after,
   secure:+x.flow.secure,pay:x.flow.pay,cost:x.flow.cost,prev40:s40.cash};
  for(let k of 'jobs cap fund cash bank share auto training apprentice union skill contract coop exclusive station renew track promises workerPlan creditPlan'.split(' '))r[k]=x[k]??false;
  for(let k of 'home pop spend land cargo service climate profit per publicShare zhouDiv priceBase rent reinvest fixedRent fixedMortgage scars'.split(' '))r[k]=e[k];
  r.q37=e.market;r.down37=e.principal;r.stage=a.slice(8,12).map(({s})=>[s.jobs,s.eco.per,+!!s.renew,s.eco.spend]);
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
