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
  if(k.run>=2&&debt()>4*base&&x.publicShare>8){
   const units=Math.min(2,x.publicShare-8);
   sold=R(.0075*units*x.value);
   if(sold>0){x.fund+=sold;x.publicShare-=units;k.stockSold+=units;evt('市府折价卖掉 '+units+'% 港企股份，收回 '+sold+' 万。以后居民少领一份股息。')}
  }
  if(!old&&k.run>=2&&debt()>6*base&&deficit){
    stage=1;k.first||=y;k.since=y;k.ok=0;
    evt('市府连续欠债，银行停买新债。双方同意展期，公交先减班。');
  }else if(old){
    // Principal remains in the treasury balance. A haircut is taken once per workout.
    const paid=debt()===0||x.fund>=prev.fund+Math.max(3,.035*Math.abs(prev.fund));
    k.ok=paid?prev.ok+1:0;
    if(k.ok>=2||!debt()){
      stage=0;k.ok=0;k.run=0;evt('预算恢复自主，市里开始补修停用的车站。');
    }else if(old===1&&y>prev.since&&!paid&&(debt()>8*base||y-prev.since>=2)){
      stage=2;k.defaulted||=y;k.since=y;
      haircut=R(debt()*.44);x.fund+=haircut;
      evt('市债违约，债权人减记 '+haircut+' 万。预算交给托管组，选举照常举行。');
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
    if(gap>0){x.fund=m(x.fund+gap);haircut+=gap;evt('托管期间不能再加借，债权人再减记 '+gap+' 万。')}
  }
  k.quality=c(R(prev.quality+.19*(92-prev.quality)-.48*cut+.35*repair),20,98);
  if(prev.quality>=77&&k.quality<77)evt('末班车提前了。下夜班的人得自己凑车钱。');
  if(prev.quality>=60&&k.quality<60)evt('技校停开晚课，街诊所缩短门诊，旧楼漏雨无人修。');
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
    evt('北汐银行资不抵债，原股东清零。外地银行接手存款和贷款。');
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
  if(k.level>prev.level)evt(k.level===2?'银行收紧放款，港企也得补抵押。':'信贷员开始逐笔复核首付和工资单。');
  if(!k.level&&prev.level)evt('银行恢复正常放款。');
  k.listed=m(Math.min(9,.54*prev.listed+h.sales));
  k.pain=m(c(.54*prev.pain+.46*(.09*h.short+.11*h.board+.20*h.sales+.15*h.late),0,10));
  k.totalSale+=h.sales;k.totalCases+=h.cases;
  if(!k.events.length&&h.sales)evt('这一年，街坊有 '+h.sales+' 套房被迫出售，附近成交价受到影响。');
  if(!k.events.length&&h.cases)evt('又有 '+h.cases+' 户街坊办理破产，银行把损失记进了账。');
  Object.assign(k,{cap:m(cap),late:h.late,cases:h.cases,sale:h.sales,loss,cityLoss,portLoss,homeLoss,netIncome,deposit:deposits,
    outside:m(outside),liquid,wholesale,aid:m(h.aid),assets:m(loans+liquid),year:y});
  if(y===2033)k.events.unshift(['市政府给银行注资 72 万，还答应在银行遇到困难时再帮一次。','本地股东补入 24 万，银行先复核贷款。','外地银行注入 110 万，贷款审批交给总行。'][k.policy]);
  k.news=k.events.join('');
  if(!Number.isFinite(k.fund+k.assets+k.credit)||Math.abs(k.assets-k.cap-k.deposit-k.wholesale)>.011)throw Error('unbalanced bank');
  return k;
 }
 return {start,close,add,book,hardship,hearing};
}
const Bank9=createBank9();
