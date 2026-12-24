'use strict';
// A single implementation runs the canonical letter and every simulated future.
// Never replace the campaign seed when sampling a tail.
function policy6(s,tail=s.seed){
 return {ai:1,rival:2,tail,move:!!(s.workerPlan&1),refi:!!(s.workerPlan&2),
  offer:[0,30,120,30][s.creditPlan],safe:s.creditPlan===3};
}
function future6(h,tail=h.s.seed,detail=true){
 const policy=policy6(h.s,tail);
 const assert=v=>{if(!v)throw Error('北汐账本校验失败')};

 let ai=0,stale=0,removed=0,defaults=0,guaranteed=0,guaranteeCall=0,shortfall=0,insolvent=0,distress=0;

 let offered=0,facilityUntil=0,extraOrders=0,bidWon=false,newCargo=0,savedInt=0,paidCosts=0,eligibleZ=0,eligibleRenew=false;
 let moved=0,extLeft=0,extWork=0,extFee=0,refi=0,apr=0,payment=0,rollover=0,refiFee=0,principalPaid=0;
 let aiOther=0,divert=0,openLag=0,missed=0,missYears=0,secureCount=0,avgJobs=0,avgCargo=0;
 const competition=policy.rival||0;
 const committed=!!policy.offer;
 const lineDuration=4;
 let venture=0,liShare=0,swap=0,joined=0,equityBook=0,swapValue=0,breakout=0,launched=0;
 let mismatch=0,offYears=0,early=0,late=0,everWeak=0;
 const discretionary=1;
 const history=[],book=Array.from({length:3},()=>({}));
 function post(i,opening,earned,basic,housing,interest,dividend,returns,fees,emergency,extra,business,close){
   const diff=cent(opening+earned-basic-housing-interest+dividend+returns-fees-emergency-extra+business-close);
   assert(diff===0);
   if(detail)for(let [k,v] of Object.entries({earned,basic,housing,interest,dividend,returns,fees,emergency,extra,business}))
    book[i][k]=cent((book[i][k]||0)+v);
 }
 function optional(open,incr){return cent(Math.min(Math.max(0,open+incr-3),discretionary*(.20*Math.max(0,incr)+.01*Math.max(0,open-3))))}

 let portfolio=0,broken=0,scar=0,impacted=0;
 const earn=balance=>cent(Math.max(0,balance-3)*.02);

 const origin=h.s;
 if(![6,7].includes(origin.edition)||origin.track.length!==12||origin.votes.length!==3)throw Error('incomplete campaign');
 const modern=origin.edition===7,backed=modern&&origin.promises?.includes('patent'),
 upgrade=modern&&origin.promises?.includes('upgrade'),voice=modern&&origin.track[11]==='workers',
 stableJobs=modern&&origin.promises?.includes('stable');
 const seed=policy.tail??origin.seed, years=[],sales=[],courses=[],tenders=[];
 const base=h.projection6||prosperity4(h),startWealth=base.rows.map(x=>x.after);
 const owner=origin.house==='自住房',active=origin.votes.every(v=>v.winner===0);
 let x=origin,shen=startWealth[0],debt=owner?cent(x.eco.market-x.eco.principal-4):0;
 const fixedHome=cent(shen/2);let reserve=0,streak=0,unstable=+(!x.flow.secure),trainingEnd=0,shift=0,denied=0;
 let pool=0,grants=0,tuition=0,profitShare=0,publicGrants=0,cityGrants=0,school=null;
 let zhouCost=0,per=0,weakYears=0,negativeYears=0,paidYear=0,liquidated=0;
 let loanInterest=0;
 const children=['沈遥','林禾','周宁'].map((name,i)=>({name,i,full:false,route:'',first:0,years:0}));
 for(let n=12;n<32;n++){

  const s0=cent(shen-fixedHome),l0=x.cash,z0=cent(x.eco.zhouDiv+portfolio-zhouCost);

  let wageCut=0;
  const linReturn=earn(l0),shenReturn=earn(s0),zhouReturn=earn(z0);
  portfolio=cent(portfolio+zhouReturn);
  const year=2030+n,old=x.eco,roll=k=>draw(seed,3000+40*k+n);
  const a=band(roll(0)),w=band(roll(1));
  const accident=roll(12)<.02?7:roll(12)<.075?3:0;
  // Same competitive frontier, different adoption costs and speed.
  const scale=policy.ai,oldAi=ai;
  const intensity=(voice?.8:1)*[1.15,1,.8][origin.auto]*(x.track[9]==='out'?1.12:1)*(x.bank<150?.56:1);
  const delta=Math.min(.92-ai,scale*intensity*(.006+(roll(9)<.24?.074:0))*(1-ai*.64));
  ai+=delta;
  const loss=Math.round(430*ai)-Math.round(430*oldAi),newJobs=Math.round((x.training||x.apprentice?170:85)*ai)-Math.round((x.training||x.apprentice?170:85)*oldAi);
  removed+=loss-newJobs;
  const tech=x.skill||x.redeployed,contractor=x.coop&&origin.track[9]==='local';
  const exposure=tech?.14+.24*stale:contractor?.25:hiredAway(x)?.42:.54;
  const risk=clip((stableJobs?.84:1)*exposure*ai+delta*(tech?.52:1.2),0,.55);
  const investment=Math.round(500*delta);
  x={...x,jobs:x.jobs-loss+newJobs,bank:x.bank-investment,aiStock:ai,extraRisk:risk,newProfit:Math.round(72*ai)};
  if(tech)stale=Math.min(1,stale+delta*1.6);
  // A rival's installed equipment and equipment growth are distinct from our enforcement or tax rules.
  aiOther=Math.min(.96,aiOther+(1-aiOther*.64)*(.006+(roll(27)<.24?.074:0))*(competition===2?1.42:1));
  const lead=competition?aiOther-ai-(upgrade?.13:0)+(competition===2?.14:0)+[-.09,0,.09][origin.auto]:0;
  const contested=competition?Math.round(clip(36*lead,-22,22)):0;
  divert+=contested;openLag+=lead;
  // A new voluntary family guarantee for a bridge facility, never the paid-off loan from 2038.
  const collateral=Math.round(.18*Math.max(0,valuation4(x).firm-x.bank));

  if(!defaults&&!offered&&x.bank<0&&x.bank+collateral>=0){
    offered=year;eligibleZ=z0;eligibleRenew=x.renew;
    if(committed){
      const size=policy.safe?(z0>=38?30:0):policy.offer;
      if(size){
       guaranteed=year;facilityUntil=year+lineDuration-1;
       // This is a working-capital line, not a transfer to the company.
       // Delivery requires upfront certification. The order can still go to the rival.
       const premium=size===120?31:9;
       x={...x,bank:x.bank-premium};paidCosts+=premium;
       bidWon=roll(23)<clip(.74+.045*band(roll(24))-.24*lead,.40,.91);
       extraOrders=bidWon?(size===120?32:14):0;
      }
    }
  }

  const activeLine=committed&&guaranteed&&!defaults&&year<=facilityUntil;
  const attached=activeLine?(policy.safe?30:policy.offer):0;
  const cheap=attached?Math.min(creditCost(x.bank),Math.round(Math.min(Math.max(0,-x.bank),3*attached)*.04)):0;
  const serviceCost=activeLine?(attached===120?6:3):0;
  const order=activeLine?extraOrders:0;
  savedInt+=cheap;paidCosts+=serviceCost;
  x={...x,exportDelta:order-contested,contractCost:serviceCost,savedInterest:cheap};
  let bail=0;
  // Exporting an automation retrofit, with the cooperative paying its own costs.
  if(origin.coop&&!launched&&year<=2052&&x.cash>=5&&x.skill&&x.flow.secure&&roll(10)<(backed?.68:contractor?.46:.19)){
    launched=year;venture=backed?8:5;
  }
  const startup=launched===year?2:0;
  if(launched&&!joined&&venture>0){
    const sale=roll(11),quality=(contractor?.085:0)+(x.flow.secure?.05:0)+(x.renew?.025:0);
    if(sale<.065)venture=0;
    else if(sale<.24+quality+(.13*ai)){venture=cent(venture*(1.9+roll(13)*1.1));breakout++}
    else venture=cent(venture*(.74+.44*roll(13)));
    // A profitable, liquid operator buys the supplier with common shares, protecting preferred stock.
    const firm=valuation4(x).firm,ordinary=100-(origin.law===2?12:0);
    if(!defaults&&x.bank>=250&&x.eco.profit>0&&x.renew&&venture>=500&&firm>0&&roll(14)<.32){
      const bookValue=cent(Math.min(venture,firm*.90));
      const pct=ordinary*bookValue/(firm+bookValue);
      joined=year;liShare=.40*pct;swap=liShare;swapValue=bookValue;
      const before=x.share;
      x={...x,share:x.share*(1-pct/ordinary)};
      assert(Math.abs(before/ordinary-x.share/ordinary*(1+bookValue/firm))<1e-8);
      assert(liShare+x.share<=ordinary+.000001);
      equityBook=bookValue;
    }
  }
  equityBook=cent(equityBook*.95);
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

  // A single, priced rollover. Transfer cash and new principal in lockstep; never forgive debt.
  if(policy.refi&&owner&&!refi&&x.cash<0&&debt>0&&year<=2051){
    const ceiling=cent(Math.max(0,old.home*(.78)));
    if(debt<=ceiling){
     const top=cent(Math.min(-x.cash,Math.max(0,ceiling-debt)));
     const fee=cent((debt+top)*.02);
     const proposed=cent(debt+top);
     const rate=.045,annuity=cent(proposed*rate/(1-(1+rate)**-20));
     if(annuity<x.eco.fixedMortgage&&top>fee){
      apr=rate;payment=annuity;refi=year;rollover=top;refiFee=fee;
      const before=cent(x.cash-debt);
      x={...x,cash:cent(x.cash+top-fee)};debt=proposed;
      assert(cent(x.cash-debt)===cent(before-fee));assert(debt<=ceiling);
     }
    }
  }
  const intDue=cent(debt*apr);
  const cost=refi?(debt>0?(year>=refi+19?cent(debt+intDue):Math.min(payment,cent(debt+intDue))):0):owner?(debt>0?Math.min(x.eco.fixedMortgage,cent(debt+x.eco.fixedMortgage-1)):0):x.eco.fixedRent;
  if(owner&&debt>0){
   const next=cent(Math.max(0,debt-(refi?cost-intDue:1)));principalPaid=cent(principalPaid+debt-next);debt=next;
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
  x={...x,gapTrial:scar>0};
  let d=settle4(x,n,'continue',a,w,roll(2),0).d;
  // A new position only counts after the first actual full year of work.

  // A technician can move to a different employer. A contract replaces local pay and includes travel.
  let external=false;
  if(policy.move&&x.skill&&!studying){
    if(!extLeft&&(unstable>=1||x.cash<0||x.track[9]==='out')){
      const chance=clip(.23+(x.coop?.09:0)+(x.union?.05:0)+(x.training?.04:0)+.025*Math.min(unstable,4)-.12*aiOther,.06,.55);
      if(roll(20)<chance){extLeft=4;if(!moved)moved=year}
    }
    if(extLeft>0){
     extLeft--;
     if(roll(21)<.91-.17*aiOther){
       external=true;extWork++;
       const fee=.8;
       d.flow.pay=cent(6+Math.sign(band(roll(22)))-fee);extFee=cent(extFee+fee);
       d.flow.secure=true;d.secure=true;d.station="外地检修";d.employed=true;
       broken=0;scar=0;
     }else{
       d.flow.secure=false;d.secure=false;d.flow.pay=1+Math.sign(band(roll(22)));d.station="外地零工";d.employed=false;
     }
    }
  }
  if(x.redeployed&&d.flow.secure&&!shift)shift=year;if(exam||switched)stale=0;
  if(studying){
   d.flow.pay=Math.min(1,d.flow.pay);d.flow.secure=false;d.secure=false;
   d.station=exam?'夜校结业':'夜校在读';d.employed=false;
  }
  d.flow.cost=cost;
  {
    if(exam){broken=0;scar=0}
    else if(!studying){
     if(d.flow.secure){
      if(scar){wageCut=1;scar--}
      broken=0;
     }else if(++broken>=2){scar=2;impacted++}
    }
   }
   let pay=d.flow.pay-wageCut,ec=d.eco;
  unstable=d.flow.secure?0:unstable+1;
  if(!d.flow.secure)weakYears++;

  if(!d.flow.secure&&!studying){
   if(year<=2046)early++;
   if(year>=2057)late++;
   if(d.station==='待业')offYears++;
   if(++mismatch>=2)everWeak=1;
  }else mismatch=0;
  const business=cent(ec.privatePay*liShare/(100-(origin.law===2?12:0)));
  const zhouDividend=cent(ec.zhouDiv-old.zhouDiv);
  const linFree=cent(pay-cost+ec.per-ec.transfers-paid+linReturn-accident-startup+business);
  const linSpend=optional(l0,linFree);
  let net=cent(linFree-linSpend);
  // Enforce a two-year test and value distressed equipment below its in-use value.
  const operating=x.bank+d.bank,liquidation=Math.round(.18*Math.max(0,valuation4(withDelta(x,d)).firm-operating));
  distress=operating<0?distress+1:0;
  const gapDue=Math.max(0,-operating-liquidation);

  const pledge=attached;
  // At maturity, collateral must cover remaining debt; call only the uncovered balance.
  const creditRoom=committed&&year>=facilityUntil?0:pledge;
  if(!defaults&&distress>=2&&gapDue>creditRoom){
   defaults=year;bail=pledge?Math.min(pledge,gapDue):0;
   d.share=-x.share;d.bank=-x.bank;d.refounded=true;d.jobs-=100;liShare=0;equityBook=0;
   ec.publicShare=0;ec.founder=0;
  }
  const zInterest=cent(Math.max(0,-z0)*.06);
  const zFree=cent(zhouDividend+zhouReturn+ec.per-accident-zInterest);
  const zSpend=optional(z0,zFree-bail);
  if(bail){guaranteeCall=bail;shortfall=cent(Math.max(0,bail-z0-zFree));if(shortfall>0)insolvent=year}
  portfolio=cent(portfolio+ec.per-zInterest-accident-zSpend-bail);
  reserve=cent(reserve-grant+ec.earmark);profitShare+=ec.publicPay;
  pool=cent(pool+ec.earmark);per=cent(per+ec.per);tuition=cent(tuition+paid);
  // One representative family plus the other training places supported citywide.
  const shenIncome=(active&&year<=2045?2:1)+(x.fund<0?-1:0)+Math.sign(a);
  const shenLabor=shenIncome-(year>2045&&roll(15)<ai*.42?2:0);
  const sInterest=cent(Math.max(0,-s0)*.06);
  const sFree=cent(shenLabor+shenReturn-accident+ec.per-sInterest);
  const sSpend=optional(s0,sFree);
  shen=cent(shen+sFree-sSpend);
  if(year===2055){
   // The three households have children in the same graduating class.
   const resources=[cent(shen-fixedHome),cent(x.cash+net),cent(ec.zhouDiv-zhouCost+portfolio)];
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
  avgJobs+=x.jobs;avgCargo+=x.eco.cargo;secureCount+=Number(x.flow.secure);
  if(!x.renew)missYears++;
  if(order)newCargo+=Math.min(order,Math.max(0,ec.cargo-Math.max(8,ec.world-order)-ec.local-ec.region));
  const s1=cent(shen-fixedHome),l1=x.cash,z1=cent(ec.zhouDiv+portfolio-zhouCost);
  const fee=i=>year===2055?school[i].spent:0;
  post(0,s0,5+shenLabor,3,2,sInterest,ec.per,shenReturn,fee(0),accident,sSpend,0,s1);
  post(1,l0,pay+3,3,cost,ec.transfers,ec.per,linReturn,paid+fee(1),accident,linSpend,cent(business-startup+(year===refi?rollover-refiFee:0)),l1);
  post(2,z0,6,3,3,zInterest,ec.per,zhouReturn,fee(2),accident,zSpend,cent(zhouDividend-bail),z1);
  if(detail)history.push({year,opening:[s0,l0,z0],closing:[s1,l1,z1],ai:cent(ai),risk:cent(risk),venture,liShare:cent(liShare),jobs:x.jobs,bank:x.bank,accident,secure:d.flow.secure,studying,publicShare:ec.publicShare,zhouShare:cent(x.share)});

  if(year>=2058)for(const child of children){
   const i=child.i,degree=school[i].enroll;
   const access=i===0?(active?.12:.045):i===1?(shift&&shift<year?.1:origin.coop?.05:0):x.share>50&&x.bank>0?.27:.1;
   const demand=clip((x.jobs-1000)/1500+(x.eco.spend-100)/300,-.22,.14);
   const p=clip((degree?.56:.26)+access+demand+(child.full?.15:0)-ai*(degree?.12:.33),.08,.97);
   child.full=roll(6+i)<p;
   if(child.full){child.years++;if(!child.first)child.first=year}
  }
  // Use the same mark for the letter's yearly balances and its closing statement.
  const linWorth=detail&&modern?cent(cent(x.cash+(owner?ec.home-debt:0))+
   cent(liShare*(valuation4(x).firm+equityBook)/100)+(joined?0:cent(.40*Math.min(venture,5)))):null;
  years.push({year,linWorth,contested,order,external,ai:cent(ai),aiOther:cent(aiOther),removed,zhouShare:cent(x.share),linShare:cent(liShare),emergency:accident,consumption:linSpend,shenCash:s1,zhouCash:cent(ec.zhouDiv+portfolio-zhouCost),jobs:x.jobs,bank:x.bank,fund:x.fund,share:ec.publicShare,asset:valuation4(x).public,sale,
   pop:ec.pop,cargo:ec.cargo,spend:ec.spend,home:ec.home,dividend:ec.per,payout:ec.publicPay,allocation:ec.earmark,grants:cent(grant+other),reserve,
   cash:x.cash,net,pay,cost,debt,paid,grant,cityAid,studying,exam,switched,secure:d.flow.secure,station:d.station,interest:ec.transfers});
 }
 const end=valuation4(x),balance=cent(x.cash+(owner?x.eco.home-debt:0));

 const fval=end.firm+equityBook;
 const liEquity=cent(liShare*fval/100);
 const unlisted=joined?0:cent(.40*Math.min(venture,5));
 const finish=[cent(shen),cent(balance+liEquity+unlisted),cent(x.share*fval/100+x.eco.zhouDiv-zhouCost+portfolio)];
 if(detail&&modern)assert(years.at(-1).linWorth===finish[1]);
 const major=liShare>=10&&liEquity>=100;
 if(major)assert(launched&&joined&&origin.coop);
 if(insolvent)assert(guaranteed&&defaults&&committed&&shortfall>0);
 if(owner)assert(cent(debt+principalPaid)===cent(origin.eco.market-origin.eco.principal-4+rollover));
 const total={payment,apr,offered,eligibleZ,eligibleRenew,bidWon,newCargo,savedInt,paidCosts,refi,rollover,refiFee,moved,extWork,extFee,avgJobs,avgCargo,missYears,secureCount,divert,openLag,unlisted,removed,early,late,everWeak,offYears,ai:cent(ai),launched,joined,swap:cent(swap),swapValue,liShare:cent(liShare),liEquity,major,breakout,defaults,guaranteed,guaranteeCall,shortfall,insolvent,book,history,linCash:x.cash,shenCash:cent(shen-fixedHome),zhouCash:cent(x.eco.zhouDiv+portfolio-zhouCost)};
 children.forEach((c,i)=>{
  const graduate=school[i].enroll;
  c.route=!c.full?['在邻市接短期项目','按天接仓库的散活','在等下一轮招聘'][i]:
   i===0?(graduate?'在规划院做测绘员':'在社区服务站上班'):
   i===1?(graduate?'进了港区设备检修组':'在货运站排上了全年班'):
   x.share>50&&x.bank>0?'进港企做航线调度':graduate?'在外港做物流分析':'在邻港仓库值班';
 });
 return {total,impacted,origin,x,base,years,children,school,owner,active,startWealth,finish,shen,zhouCost,
  sales,courses,tenders,denied,trainingEnd,shift,weakYears,negativeYears,loanInterest,publicGrants,cityGrants,paidYear,
  pool,grants,reserve,tuition,liquidated,profitShare,per,debt,end};
}

