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
    const f=C.family(h.cash,own,amount,own?4:3);f.reset=2030;f.secure=true;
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
   const k=x.civic,e=x.eco,y=2030+n,t=credit(x),f={...h.f,cash:h.cash};
   C.beginYear(f);
   const strain=Bank9.hardship(k.quality);
   let bridge=h.bridge,buy=false,upfront=0;
   if(n===7&&!f.owner&&!f.board&&!f.claim&&(!f.badLast||y-f.badLast>=4)&&o.buy9){
     const need=cent(Math.max(0,e.principal+3-h.cash));
     const limit=R((o.steady?15:8)*(1-.76*t))+(k.policy===0?2:0);
     if(need<=limit&&(!k.foreign||o.steady||h.cash>=e.principal)){
       f.owner=buy=true;f.principal=cent(e.home-e.principal);f.cost=e.mtg;f.reset=y;bridge=need;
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
   C.settleFamily(f,y,help,t,e.home,e.rent,o.steady,o.pay+e.per-fee,cost,o.grant-h.grant-bill-repay);
   if(n===11)bridge=0;
   return {...o,f,cash:f.cash,late:f.late,bridge,renting:!f.owner,arrears:f.claim,who:f.sale?'卖房还债':f.badLast===y?'申请破产':o.who};
 }
 function year(before,x,n,d){
   const k=before.civic,e=x.eco,y=n+2030,t=credit(before),a=Bank9.hardship(k.quality);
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
       f.cost=f.owner?e.fixedMortgage:e.fixedRent;f.reset=y;
     }
     let flow=cent(x.cash-before.cash-(n>=4?a*(x.skill?.45:1.15):0));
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
     const cost=x.plan111?.id==='defer'&&f.owner?cent(f.cost-1):C.housing(f,y,e.rent,!!before.secure,false);
     if(x.v111){d.station=x.station;d.secure=x.secure;d.employed=x.employed}
     const loss=cent(a*(x.skill?.45:1.1)+(x.promises.includes('shared')?.15:0));
     const inc=cent(w.pay+e.per-loss);
     C.settleFamily(f,y,k.stage===2?{...C.plans.E,voucher:2}:C.plans.E,t,e.home,e.rent,w.secure,inc,cost,w.award-w.repay+extra);
     x.house=f.owner?'自住房':f.board?'借住':'长租房';
     x.flow=d.flow={...w,cost,interest:f.interest,net:cent(f.cash-before.cash),charge:loss,
      why:w.why+(f.sale?'房贷断供，银行已经卖房抵债。':'')+(f.badLast===y?'余债进入破产程序。':'')+(f.board?'家里暂时借住。':'')};
   }
   x.lin=f;x.cash=f.cash;d.cash=cent(x.cash-before.cash);
   Bank9.add(book,f);book.credit+=x.loan;book.aid+=f.help;
   // Pilot households approximate the housing market. Their housing grants are paid from the budget.
   book.aid=cent(book.aid); x.fund=cent(x.fund-book.aid);d.fund=cent(x.fund-before.fund);
   x.pending9=book;
   if(n%4!==3)close(x,before,n,d);
   return x;
 }
 function close(x,before,n,d){
   const e=x.eco,k=x.civic,h=x.pending9;
   const sheet={fund:x.fund,bank:x.bank,tax:e.tax,dues:e.dues,margin:e.budget+e.interest,
     value:valuation4(x).firm,profit:e.profit,publicShare:e.publicShare,loan:x.debt};
   x.civic=Bank9.close(k,sheet,h,2030+n,band(draw(x.seed,7120+n)));
   x.fund=sheet.fund;x.bank=sheet.bank;x.eco={...e,publicShare:sheet.publicShare};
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
