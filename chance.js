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
