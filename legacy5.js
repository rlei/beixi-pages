'use strict';
// The twelve-year campaign is immutable. Streams outside the campaign range
// make a letter reproducible, including when a single decision is changed.
function afterTwenty(h){
 const origin=h.s;
 if(origin.edition!==5||origin.track.length!==12||origin.votes.length!==3)throw Error('incomplete campaign');
 const seed=origin.seed, years=[],sales=[],courses=[],tenders=[];
 const base=prosperity4(h),startWealth=base.rows.map(x=>x.after);
 const owner=origin.house==='自住房',active=origin.votes.every(v=>v.winner===0);
 let x=origin,shen=startWealth[0],debt=owner?cent(x.eco.market-x.eco.principal-4):0;
 let reserve=0,streak=0,unstable=+(!x.flow.secure),trainingEnd=0,shift=0,denied=0;
 let pool=0,grants=0,tuition=0,profitShare=0,publicGrants=0,cityGrants=0,school=null;
 let zhouCost=0,per=0,weakYears=0,negativeYears=0,paidYear=0,liquidated=0;
 let loanInterest=0;
 const children=['沈遥','林禾','周宁'].map((name,i)=>({name,i,full:false,route:'',first:0,years:0}));
 for(let n=12;n<32;n++){
  const year=2030+n,old=x.eco,roll=k=>draw(seed,3000+40*k+n);
  const a=band(roll(0)),w=band(roll(1));
  // Every fifth year the shipper looks again. No second signing bonus.
  if(year%5===1){
   const goal=165+Math.round((year-2041)/5)*2,win=x.cap>=goal;
   tenders.push({year,goal,cap:x.cap,win,changed:win!==x.renew});
   if(win!==x.renew)x={...x,renew:win,jobs:x.jobs+(win?60:-60)};
  }
  // An outside investor buys one percentage point of the original preferred
  // stock at a 20% markdown. No new shares are issued. No family gets the cash.
  streak=x.fund< -200?streak+1:0;
  let sale=0;
  if(streak>=2&&old.publicShare>8){
   sale=Math.round(valuation4(x).firm*.008);
   if(sale>0){
    x={...x,fund:x.fund+sale,eco:{...old,publicShare:old.publicShare-1}};
    sales.push({year,sale});liquidated+=sale;streak=0;
   }
  }
  if(!owner&&(n-8)%5===0)x={...x,eco:{...x.eco,fixedRent:old.rent}};
  const cost=owner?(debt>0?Math.min(x.eco.fixedMortgage,cent(debt+x.eco.fixedMortgage-1)):0):x.eco.fixedRent;
  if(owner&&debt>0){
   debt=cent(Math.max(0,debt-1));
   if(!debt)paidYear=year;
  }
  let grant=0,cityAid=0,paid=0,studying=false,exam=false,switched=false;
  // Seats and tuition are separate hurdles. A certificate can still take
  // several years to convert into a full-time technical position.
  const exposed=x.track[9]==='out'&&!x.skill&&!hiredAway(x);
  if(!x.redeployed&&!trainingEnd&&!x.skill&&courses.length<3&&(unstable>=1||exposed||x.cash<3)&&year<=2059){
   const seat=clip(.23+(x.training?.25:0)+(x.union?.09:0)+(reserve>=3?.2:0)+(x.fund<0?-.12:.05)+Math.min(.18,.04*unstable),.09,.92);
   if(roll(3)<seat){
    const support=x.training?(x.fund>=0?3:1):x.fund>=300?1:0;
    const subsidy=Math.min(reserve,4-support);
    const fee=cent(4-support-subsidy);
    if(fee===0||x.cash>=fee+1){
     studying=true;grant=subsidy;cityAid=support;paid=fee;
     exam=roll(4)<clip(.69+(x.training?.12:0)+(x.union?.05:0)-(x.cash<0?.12:0),.38,.93);
     courses.push({year,fee,grant,cityAid,exam});if(exam)trainingEnd=year;
    }else denied++;
   }
  }
  if(!x.redeployed&&!studying&&(trainingEnd||x.skill)&&(trainingEnd||unstable>=1||x.cash<3)){
   const offer=clip(.32+(x.renew?.12:-.09)+(x.jobs-1000)/1100+(x.track[9]==='in'?.1:0)+(x.bank<0?-.13:0),.1,.9);
   if(roll(5)<offer){
    x={...x,skill:true,redeployed:true};switched=true;
   }
  }
  let d=settle4(x,n,'continue',a,w,roll(2),0).d;
  // A new position only counts after the first actual full year of work.
  if(x.redeployed&&d.flow.secure&&!shift)shift=year;
  if(studying){
   d.flow.pay=Math.min(1,d.flow.pay);d.flow.secure=false;d.secure=false;
   d.station=exam?'夜校结业':'夜校在读';d.employed=false;
  }
  d.flow.cost=cost;
  let pay=d.flow.pay,ec=d.eco;
  unstable=d.flow.secure?0:unstable+1;
  if(!d.flow.secure)weakYears++;
  let net=cent(pay-cost+ec.per-ec.transfers-paid);
  reserve=cent(reserve-grant+ec.earmark);profitShare+=ec.publicPay;
  pool=cent(pool+ec.earmark);per=cent(per+ec.per);tuition=cent(tuition+paid);
  // One representative family plus the other training places supported citywide.
  const shenIncome=year<=2051?(active&&year<=2045?2:1)+(x.fund<0?-1:0)+Math.sign(a):0;
  shen=cent(shen+shenIncome);
  if(year===2055){
   // The three households have children in the same graduating class.
   const resources=[shen,cent(x.cash+net),cent(ec.zhouDiv-zhouCost)];
   const opportunities=resources.map((money,i)=>{
    let aid=0,bursary=0;
    if(i===1&&money<7){
     aid=x.fund>100?2:x.fund>=0?1:0;
     bursary=Math.min(reserve,4-aid);reserve=cent(reserve-bursary);
     grant=cent(grant+bursary);cityAid+=aid;
    }
    const fee=cent(4-aid-bursary);
    const enroll=fee===0||money>=fee+1;
    if(!enroll){reserve=cent(reserve+bursary);grant=cent(grant-bursary);cityAid-=aid}
    const spent=enroll?fee:0;
    if(i===0)shen-=spent;
    if(i===1)net=cent(net-spent);
    if(i===2)zhouCost+=spent;
    return {enroll,aid:enroll?aid:0,bursary:enroll?bursary:0,spent,resources:money};
   });
   school=opportunities;
  }
  const other=cent(Math.min(reserve,1+Math.min(3,Math.max(0,1000-x.jobs)/60)));
  reserve=cent(reserve-other);grants=cent(grants+grant+other);
  cityGrants+=cityAid;publicGrants=cent(publicGrants+grant);
  // New seats in other households sustain local demand and opportunities.
  d.fund-=cityAid;
  d.jobs+=Math.floor(other/2);
  loanInterest=cent(loanInterest+ec.transfers);
  d.cash=net;d.flow.net=net;
  d.eco.scars=clip(x.eco.scars+(x.cash+net<0?1:-1),0,4);
  x=withDelta(x,d);
  if(x.cash<0)negativeYears++;
  if(year>=2058)for(const child of children){
   const i=child.i,degree=school[i].enroll;
   const access=i===0?(active?.12:.045):i===1?(shift&&shift<year?.1:origin.coop?.05:0):x.share>50&&x.bank>0?.27:.1;
   const demand=clip((x.jobs-1000)/1500+(x.eco.spend-100)/300,-.22,.14);
   const p=clip((degree?.56:.26)+access+demand+(child.full?.15:0),.08,.97);
   child.full=roll(6+i)<p;
   if(child.full){child.years++;if(!child.first)child.first=year}
  }
  years.push({year,jobs:x.jobs,bank:x.bank,fund:x.fund,share:ec.publicShare,asset:valuation4(x).public,sale,
   pop:ec.pop,cargo:ec.cargo,spend:ec.spend,home:ec.home,dividend:ec.per,payout:ec.publicPay,allocation:ec.earmark,grants:cent(grant+other),reserve,
   cash:x.cash,net,pay,cost,debt,paid,grant,cityAid,studying,exam,switched,secure:d.flow.secure,station:d.station,interest:ec.transfers});
 }
 const end=valuation4(x),balance=cent(x.cash+(owner?x.eco.home-debt:0));
 const finish=[cent(shen),balance,cent(end.zhou-zhouCost)];
 children.forEach((c,i)=>{
  const graduate=school[i].enroll;
  c.route=!c.full?['在邻市接短期项目','按天接仓库的散活','在等下一轮招聘'][i]:
   i===0?(graduate?'在规划院做测绘员':'在社区服务站上班'):
   i===1?(graduate?'进了港区设备检修组':'在货运站排上了全年班'):
   x.share>50&&x.bank>0?'进港企做航线调度':graduate?'在外港做物流分析':'在邻港仓库值班';
 });
 return {origin,x,base,years,children,school,owner,active,startWealth,finish,shen,zhouCost,
  sales,courses,tenders,denied,trainingEnd,shift,weakYears,negativeYears,loanInterest,publicGrants,cityGrants,paidYear,
  pool,grants,reserve,tuition,liquidated,profitShare,per,debt,end};
}
