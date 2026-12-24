
function makeYouthCode10(){
'use strict';
// V10 | money in 10,000. Only the child attached to a household is ranked, not the estate of the living parent.
const m=x=>Math.round(x*100)/100,clip=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
function tryHouse(f,idx,y,x,t,income,previous,wasStable,u,opt){
 if(opt.noRebuy||idx===1&&opt.linRent||f.owner||!f.firstSale||y-f.firstSale<2||f.sale||!f.secure||!wasStable||f.good<2||
    f.claim||f.board||f.help||f.badLast&&y-f.badLast<5||t>.76)return;
 const rate=.041+.036*t,fee=m(.025*x.home),minDown=m(((opt.strict?.35:.24)+.16*t+.04*!!x.foreign9)*x.home);
 const safePay=Math.min(previous,income)+Math.min(.5,x.per*.40);
 const factor=rate/(1-(1+rate)**-20),down=m(Math.max(minDown,x.home-.58*safePay/factor));
 const loan=m(x.home-down),annual=m(factor*loan),buffer=Math.max(4,1.5*annual);
 if(loan<0||f.cash<fee+down+buffer+(idx===1&&y<2055?(opt.tuitionReserve||0):0)||annual>safePay*.58+.01||opt.strict&&f.good<3)return;
 // Don't assume everyone with access to credit wants a second mortgage.
 if(u>clip(.60+.1*(x.rent-annual)-.32*t+.06*(f.good-2),.12,.92))return;
 const prev=f.cash;
 f.cash=m(f.cash-fee-down);f.cost=annual;f.reset=y;f.rate=rate;f.principal=loan;f.owner=true;f.refi=0;
 if(Math.abs(f.cash+x.home-loan-(prev-fee))>.011||f.sale||f.cash<buffer-.01)throw Error('rebuy ledger');
 return {y,price:x.home,fee,down,loan,annual,remaining:f.cash};
}
const kinds=['未就业','短工','港口与物流','机电技术','专业服务','公共部门','企业管理','自主经营','靠资本收入生活'];
const schools=['直接就业','职业学校','大学','海外深造'];
function makeGeneration10(o,seed,homes,L,Z,opt,draw){
 const detail=!!opt.detail,plan=opt.plan||'base',N=101;
 if(!homes||!o.bank9||!o.citizens)throw Error('requires a BX9/91 city');
 const families=[null,L,Z,...homes.map(h=>h.f)],prior=families.map((f,j)=>j===1?o.pay:j>=3?homes[j-3].pay:0),steady=families.map(f=>!!f?.secure);
 let kids=[],rebuy=null,spending=0,treasury=0,tax=0,last=null,reSold=0,escrow=0;
 const r=(j,k)=>draw(seed,3000000+2048*j+k);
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
   const asset=cash+(j===0?q.fixed:(h.owner?x.home-h.principal:0)-h.claim)
               +(j===2?x.share:j===1?q.liShare:0)*q.firmValue/100;
   const access=opt.blind?.04:j===0?(o.active?.15:.07):j===1?(shift?.064:o.coop?.047:.008):j===2?(x.share>50?.20:x.share>0?.11:.055):
          .012+.018*homes[j-3].g+.018*homes[j-3].skill;
   const c={j,raw:cash,asset,access,hard,drive:r(j,1),ability:r(j,2),risk:r(j,3),prefer:r(j,4),tie:r(j,5),bonus:0,
    school:0,finish:2055,degree:0,grant:0,gift:0,shares:0,passive:0,wage:0,wealth:0,cash:0,biz:0,started:0,closed:0,success:0,
    role:0,stable:0,firstJob:0,changes:0,lost:0,gap:0,bad:0,legacy:0,capSum:0,labor:0,spent:0,years:detail&&j<3?[]:null};
   if(asset<26&&cash<19)candidates.push(c);
   kids.push(c);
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
  const queue=kids.slice().sort((a,b)=>a.raw-b.raw||a.tie-b.tie);
  let basic=0,basePool=Math.min(35,Math.floor(Math.max(0,x.fund-20)*.15));
  for(const k of queue){
   const j=k.j, fam=families[j],avail=k.hard?0:Math.max(0,paid(j,q)-3-(j===2?q.pledge:0));
   const needs=k.raw<7&&k.asset<26,base=needs?Math.min(1,basePool):0;
   const vocational=o.training||o.apprentice;
   const assist=needs?Math.min(q.reserve,2):0;
   const grant=plan==='study'?k.bonus:plan==='mix'?k.bonus*.5:0;
   const starter=plan==='stake'||plan==='even'?k.bonus:plan==='mix'?k.bonus*.5:0;
   const tuition=[0,vocational?2.5:3.5,8,22];
   let best=.52+.28*r(j,8)+.22*k.hard,which=0;
   for(let d=1;d<=3;d++){
    const bill=Math.max(0,tuition[d]-base-assist-grant);
    if(bill>avail+.0001)continue;
    const chance=clip([0,.9,.42,.29][d]+.68*(k.ability-.5)+.22*(k.drive-.5)+k.access+.001*Math.min(100,Math.max(0,k.raw))-.18*strain,.035,.985);
    if(r(j,8+d)>chance)continue;
    const value=[0,.61,.695,.76][d]+.37*k.drive+.18*(r(j,15+d)-.5)+.10*ai+.045*(d===1&&vocational)
        -.24*bill/Math.max(1,avail)-.045*(d>=2&&x.jobs<880)-.095*strain;
    if(value>best){best=value;which=d}
   }
   const cost=tuition[which],aid=Math.min(cost,base),reserved=Math.min(cost-aid,assist),extra=Math.min(grant,cost-aid-reserved);
   basePool-=aid;basic+=aid;q.reserve=m(q.reserve-reserved);
   spending+=extra+starter;
   const family=m(cost-aid-extra-reserved);
   debit(j,q,family);
   k.school=which;k.fee=family;k.grant=m(aid+reserved+extra);k.starter=starter;
   k.finish=2055+[0,1,4,5][which];
   k.degree=which&&r(j,23)<clip(.76+.26*(k.ability-.5)+.12*k.drive-.14*strain-.10*k.hard,.33,.98)?which:0;
   if(which&&!k.degree)k.finish=2055+Math.ceil((k.finish-2055)*.6);
   // One completed cash transfer at adulthood. A parent cannot borrow to make this gift.
   const free=k.hard?0:Math.max(0,paid(j,q)-10-(j===2?q.pledge:0));
   k.gift=opt.noGifts||r(j,24)>.77?0:m((opt.giftScale??1)*free*(.055+.16*r(j,25)));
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
  if(y===2055)createChildren(q);
  const rr=tryHouse(L,1,y,x,t,job.pay,prior[1],steady[1],r(1,80+y-2042),opt);
  if(rr&&!rebuy)rebuy=rr;
  steady[1]=job.secure;prior[1]=job.pay;
  // Same re-entry underwriting for neighbouring households that have lost a home.
  for(let j=3;j<N;j++){
   const h=homes[j-3],f=h.f;
   if(f.firstSale)tryHouse(f,j,y,x,t,h.pay,prior[j],steady[j],r(j,80+y-2042),opt);
   prior[j]=h.pay;steady[j]=f.secure;
  }
  q.shen=m(q.sCash+q.fixed);
  return q;
 }
 function year(k,q){
  const {x,y,t,ai}=q,j=k.j,at=128+(y-2055)*64,u=b=>r(j,at+b);
  const familyShare=j===2?x.share:j===1?q.liShare:0,control=familyShare>50&&x.bank>0;
  if(y===2055)k.ratio=!opt.noGifts&&!k.hard&&familyShare>0&&u(31)<(.38+.36*k.prefer)?(.12+.24*u(32))*(opt.giftScale??1):0;
  k.shares=k.ratio*familyShare;
  const before=k.cash,last=k.role;
  const dividend=k.distribution||0;
  const cap=m(.022*Math.max(0,k.cash-1)+dividend);
  k.distribution=0;
  const rent=clip(.43*x.rent,.6,2.4),essential=m(1.75+rent);
  const stress=x.strain9||0,market=clip((x.jobs-970)/1400+(x.spend-100)/340,-.19,.12);
  const contacts=opt.blind?.04:j===2&&x.share<=0?.045:k.access;
  let role=0,work=0,founder=0,expense=0,spent=0;
  if(y>=k.finish){
   const prof=k.degree>=2,qualified=k.degree>0;
   // Compare noisy offers for different occupations. Job loss and re-entry use distinct streams.
   const portable=contacts+.12*(k.ability-.5)-.12*stress-.04*t;
   const controlOffer=control&&!opt.blind;
   const available=before+cap;
   if(!k.biz&&!k.started&&available>=5.2){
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
   if(!role&&cap>=essential*1.1&&u(18)<.34+.31*(last===8)){role=8}
   if(!role){
    let best=-1;
    for(let d=2;d<=6;d++){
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
   if(role>=2&&role<=7){
    k.firstJob||=y;if(k.previous&&k.previous!==role)k.changes++;
    k.previous=role;k.stable++;
   }else{
    if(last>=2&&last<=7&&role<2)k.lost++;
    k.stable=0;
   }
   k.lastTrouble=+(role<2);
   const free=m(before+cap+work+founder-expense);
   const bill=m(essential+(u(30)<.052?2:0)+.19*Math.max(0,work+founder+cap-essential));
   if(free<essential)k.gap++;
   spent=m(Math.min(free,bill));
  }
  k.passive=cap;k.capSum=m(k.capSum+cap);k.essential=essential;
  k.labor=m(k.labor+work+founder);k.wage=m(work+founder);
  // Whole-program fees include board while studying. No independent wage during study.
  k.cash=m(before+cap+work+founder-spent-expense);k.spent=m(k.spent+spent);
  if(k.cash<0||!Number.isFinite(k.cash+k.biz+cap))throw Error('youth money');
  if(y>=2060)k.capFloor=Math.min(k.capFloor??Infinity,cap/essential);
  k.role=role;
  if(k.years)k.years.push({y,status:y<k.finish?'在读':kinds[role],income:k.wage,passive:cap,expense,spent,cash:k.cash,biz:k.biz,share:m(k.shares)});
 }
 function endYear(q){
  const {x,y,t,L,ai}=q;
  if(y>=2055)for(const k of kids){
    year(k,q);
    if(k.j<3){q.school[k.j]=+(k.school>0);q.child[k.j]=!!k.stable}
  }
  if(y===2061)last=q;
 }
 function finish(){
  const q=last,{x,firmValue,zhBusiness,merged,venture}=q;
  const pack=[];
  for(const k of kids){
   const j=k.j,h=families[j],familyShare=j===1?q.liShare:j===2?x.share:0;
   const deposits=j===0?m(q.shen-q.fixed):h.cash;
   const equity=j===0?q.fixed:h.owner?m(x.home-h.principal):0;
   const debts=j===0?0:h.claim;
   const title=m(k.shares*firmValue/100);
   const familyBook=m(familyShare*firmValue/100);
   const business=j===2?zhBusiness:j===1&&!merged?.4*Math.min(venture,5):0;
   const parentalNet=m(deposits+equity+familyBook+business-debts);
   const personal=m(k.cash+title+.70*k.biz);
   // Partial succession at the observation date. Protected housing rights are never liquid cash.
   const transferable=Math.max(0,Math.min(parentalNet-title,Math.max(0,deposits-5)+Math.max(0,equity)+familyBook-title+business));
   const inherit=r(j,45)<(opt.estate??.18)&&!debts;
   const ratio=inherit?.40:0;
   const legacy=m(ratio*transferable);
   const liquid=m(Math.min(legacy,ratio*Math.max(0,deposits-5)));
   const taxDue=m(Math.max(0,legacy-30)*(opt.tax||0));
   tax+=taxDue;
   const net=m(personal+legacy-taxDue);
   const residual=m(parentalNet-title-legacy);
   if(Math.abs(net+residual+taxDue-(parentalNet+k.cash+.70*k.biz))>.03||legacy<0||title>familyBook+.01)throw Error('succession balance');
   k.inherited=+(legacy>0);k.legacy=legacy;k.tax=taxDue;k.parent=residual;
   k.equity=title;k.personal=personal;k.net=net;
   k.liquid=m(k.cash+Math.max(0,liquid-taxDue));
   k.family=m(residual+net);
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
  rank('parentStart','from');rank('net','to');rank('personal','beforeEstate');rank('full','allEstate');rank('family','familyRank');rank('liquid','liquidRank');
  let bottom=0,top=0,leap=0,fall=0;
  const matrix=Array(9).fill(0),tier=rank=>rank<=20?0:rank<=81?1:2;
  for(const k of pack){
    const a=tier(k.from),d=tier(k.to);
    matrix[3*a+d]++;bottom+=+(a===0&&d===0);top+=+(a===2&&d===2);leap+=+(a===0&&d===2);fall+=+(a===2&&d===0);
    if(!Number.isFinite(k.parentStart+k.net+k.full+k.to))throw Error('rank');
  }
  if(matrix.slice(0,3).reduce((a,b)=>a+b)!==20||matrix.slice(3,6).reduce((a,b)=>a+b)!==61)throw Error('transition');
  return {matrix,bottom,top,leap,fall,spending:m(spending),treasury,tax:m(tax),rebuy,reSold,owned:+L.owner,
    parentSale:L.firstSale,prices:x.home,deeds:x.share,ai:q.ai,children:detail&&opt.all?kids:kids.slice(0,3)};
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
 const purchasing=100+.72*wage-.98*(x.rent-3)*3+x.per*8+(o.union?1:0)+(o.training?1:0)-strain*7+climate*.35
     -pain-3*t;
 const spend=m(c(.55*x.spend+.45*purchasing*x.pop/100,55,132));
 const move=c(.052*wage+.038*(spend-100)-strain*1.12-.18*(x.rent-3)+w*.22,-3.3,1.35);
 const pop=m(c(x.pop+move,65,112));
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
 const levy=o.law===1?R(taxable*c([.88,.55,.16][o.auto]+(out?.12:0)+ai*.46,0,1)*.35):0;
 const issued=!x.failed&&o.law===2?12:0,preferred=R(Math.max(0,profit-tax)*issued/100);
 const publicPay=issued?R(preferred*x.publicShare/issued):0,earmark=m(publicPay/4);
 const per=m((levy+publicPay-earmark)/pop);
 const remaining=profit-tax-levy-preferred,privatePay=R(Math.max(0,remaining)*.22);
 const ready=x.bank+remaining-privatePay;
 const capex=ready>180+100*t?R(Math.min(Math.max(0,remaining)*.26,Math.max(0,demand-x.cap+10)*4)*(1-t*(ready>700?.18:.65))):0;
 const added=Math.floor((capex+x.reinvest)/32);
 const budget=R(tax+R(.32*cargo)-14+.85*(spend-100)+.35*(land-100)+.48*(pop-100)-R(Math.max(0,-x.fund)*.07)-12*layoff);
 if(o.bank9){x.orders9=demand;x.tax=tax;x.dues=R(.32*cargo);x.margin=budget+R(Math.max(0,-x.fund)*.07)}
 x.bank=ready-capex;x.fund+=budget;x.cap+=added;x.reinvest+=capex-added*32;
 x.jobs+=service-x.service;
 Object.assign(x,{service,home,climate,spend,land,pop,profit,cargo,per,rent});
 return {capex,earmark,payout:privatePay/(100-issued),publicPay};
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
 if(f.owner&&wants&&!f.refi&&f.cash<0&&f.principal>0&&y<=2051){
   const top=money(Math.min(-f.cash,Math.max(0,(.78-.13*t)*home-f.principal)));
   const total=money(f.principal+top),fee=money(.02*total),rate=.045+.026*t;
   const annual=money(total*rate/(1-(1+rate)**-20));
   if(top>fee&&annual<f.cost&&secure&&priorPay+per>=annual){
     f.cash=money(f.cash+top-fee);f.refi=y;f.principal=total;f.rate=rate;f.cost=annual;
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
 if(!f.principal)return 0;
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
const {clamp:c,money:m,plans,bank8,pool8,closeBank8,family,beginYear,limit,file,admission,housing,settleFamily,optional8}=require('./credit.cjs');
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
 L.late=o.cash<0?(o.prev40<0?2:1):0;L.secure=!!o.secure;L.reset=2038;
 Z.secure=true;Z.reset=2042;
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
 const has=k=>!!o.promises&&o.promises.includes(k),patent=has('patent'),upgrade=has('upgrade'),voice=o.track[11]==='workers',jobsPact=has('stable');
 const away=o.track[5]==='route'&&!o.coop&&!o.exclusive,outsourced=o.track[9]==='out';
 const pledge=opt.pledge??o.creditPlan,offer=[0,30,120,30][pledge],safe=pledge===3;
 let ai=0,rival=0,stale=0,priorJobs=o.jobs,prevPay=o.pay;
 let offered=0,until=0,pledged=0,call=0,orders=0,distress=0,guaranteeFailure=0,publicStreak=0;
 let venture=0,liShare=0,merged=0,launch=0,equityBook=0,zhStart=0,zhBusiness=0,zhEver=0;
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
   if(liShare>0){const raised=m(.8*book);f.cash=m(f.cash+raised);liShare=0}
   if(f.cash<0&&venture>0&&!merged){f.cash=m(f.cash+.4*Math.min(venture,5));venture=0}
 }
 function sellZ(f){
   const price=firmValue()*.8/100;
   if(price<=0)x.share=0;
   if(price>0&&x.share>0){const n=Math.min(x.share,Math.ceil(-f.cash/price));f.cash=m(f.cash+n*price);x.share-=n}
   if(f.cash<0&&zhBusiness){f.cash=m(f.cash+zhBusiness*.65);zhBusiness=0}
 }
 for(let i=0;i<20;i++){
  // Optional replay from one accepted night-school application, leaving the ordinary run untouched.
  if(opt.replay && i+2042===opt.replay.year+1)seed=opt.replay.future;
  const y=2042+i,n=i+12,roll=k=>draw(seed,3000+40*k+n),a=band(roll(0)),w=band(roll(1));
  const accident=roll(12)<.02?7:roll(12)<.075?3:0,t=b.credit,listing=prop*b.listed;
  if(town){
    x.strain9=bank.hardship(town.quality);
    x.foreign9=town.foreign;
    x.control9=town.stage;
  }
  const startJobs=x.jobs,oldS=shen-fixed;
  beginYear(L);beginYear(Z);
  if(L.cash<0&&(L.cash< -limit(L,t,L.secure,y)||L.late>=2)&&(liShare>0||venture&&!merged))sellLin(L);
  admission(L,y,x.home,t,p,prevPay,x.per,!o.v111&&!!(o.workerPlan&2),L.secure);
  if(Z.cash< -limit(Z,t,Z.secure,y)||Z.cash<0&&Z.late>=2)sellZ(Z);
  admission(Z,y,x.home,t,p,3,x.per,false,Z.secure);
  const cost=housing(L,y,x.rent,L.secure,false);
  const zcost=housing(Z,y,x.failed?x.rent:3,Z.secure,false);
  const oldAI=ai,intensity=(voice?.8:1)*[1.15,1,.8][o.auto]*(outsourced?1.12:1)*(x.bank<150?.56:1);
  const delta=Math.min(.92-ai,intensity*(.006+(roll(9)<.24?.074:0))*(1-ai*.64)*(1-t*(x.bank<300?.70:.20)));
  ai+=delta;
  const loss=R(430*ai)-R(430*oldAI),coef=o.training||o.apprentice?170:85,gain=R(coef*ai)-R(coef*oldAI);
  const tech=x.skill||x.redeployed,contractor=o.coop&&o.track[9]==='local';
  const exposure=tech?.14+.24*stale:contractor?.25:away?.42:.54;
  const risk=c((jobsPact?.84:1)*exposure*ai+delta*(tech?.52:1.2),0,.55);
  const aiCost=R(500*delta);x.jobs+=gain-loss;x.bank-=aiCost;
  if(tech)stale=Math.min(1,stale+delta*1.6);
  rival=Math.min(.96,rival+(1-rival*.64)*(.006+(roll(27)<.24?.074:0))*1.42);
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
  if(o.coop&&!launch&&y<=2052&&L.cash>=5&&!L.claim&&x.skill&&L.secure&&roll(10)<(patent?.68:contractor?.46:.19)*(1-.5*t)){
     launch=y;venture=patent?8:5;
  }
  if(launch&&!merged&&venture>0){
    const exit=roll(11),quality=(contractor?.085:0)+(L.secure?.05:0)+(x.renew?.025:0);
    if(exit<.065+.02*t)venture=0;
    else if(exit<.24+quality+.13*ai)venture=m(venture*(1.9+roll(13)*1.1));
    else venture=m(venture*(.74+.44*roll(13)));
    const firm=valuation(x),ord=100-(o.law===2?12:0);
    if(firm>0&&!x.failed&&x.bank>=250&&x.profit>0&&x.renew&&venture>=500&&roll(14)<.32){
      equityBook=m(Math.min(venture,firm*.90));const pct=ord*equityBook/(firm+equityBook);
      liShare=.40*pct;x.share*=1-pct/ord;merged=y;
    }
  }
  equityBook=m(equityBook*.95);
  if(y%5===1){
   const target=165+R((y-2041)/5)*2,win=x.cap>=target;
   if(win!==x.renew){x.renew=win;x.jobs+=win?60:-60}
  }
  publicStreak=x.fund< -200?publicStreak+1:0;
  if(!town&&publicStreak>=2&&x.publicShare>8){
    const sold=R(valuation(x)*.008);if(sold>0){x.fund+=sold;x.publicShare--;publicStreak=0}
  }
  let grant=0,aid=0,tuition=0,studying=false,exam=false;
  if(!x.redeployed&&!cert&&!x.skill&&night<3&&(unstable>=1||outsourced&&!away||L.cash<3)&&y<=2059){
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
  if(!x.redeployed&&!studying&&(cert||x.skill)&&(cert||unstable>=1||L.cash<3)&&
   roll(5)<c(.32+(x.renew?.12:-.09)+(x.jobs-1000)/1100+(o.track[9]==='in'?.1:0)+(x.bank<0?-.13:0)-.12*t,.1,.9)){
    x.skill=true;x.redeployed=true;stale=0;
  }
  const pulse=micro?market8(roll,x,delta):0;
  const job=job8(o,x,L,risk,a,roll(2),scar,t,away,pulse);
  if((o.v111?contract?.id==='cross':o.workerPlan&1)&&x.skill&&!studying){
    if(!cross&&(unstable>=1||L.cash<0||L.board||outsourced)&&roll(20)<c(.23+(o.coop?.09:0)+(o.union?.05:0)+(o.training?.04:0)+.025*Math.min(unstable,4)-.12*rival,.06,.55))cross=4;
    if(cross>0){cross--;
      if(o.v111)planFees=m(planFees+contract.fare);
      if(roll(21)<.91-.17*rival){external++;job.pay=m((o.v111?6-contract.fare:5.2)+Math.sign(band(roll(22))));job.secure=true;job.station='外地检修';broken=scar=0}
      else{job.secure=false;job.pay=m(1+Math.sign(band(roll(22)))-(o.v111?contract.fare:0));job.station='外地零工'}
    }
  }
  if(x.redeployed&&job.secure&&!shift)shift=y;
  if(studying){job.pay=Math.min(1,job.pay);job.secure=false;job.station=exam?'夜校结业':'夜校在读'}
  if(exam){broken=scar=stale=0}
  else if(!studying){if(job.secure){if(scar){job.pay--;scar--}broken=0}else if(++broken>=2)scar=2}
  unstable=job.secure?0:unstable+1;x.station=job.station;
  
  const op=city8(o,x,b,a,w,t,listing,demand*b.pain,(active?orders:0)-contested,finance,ai,opt.stickyRent);
  invest+=op.capex+aiCost;
  const grossL=m(op.payout*liShare),grossZ=m(op.payout*x.share);
  const linDiv=nx?nx.distribute(1,grossL):grossL,zDiv=nx?nx.distribute(2,grossZ):grossZ;
  const recovery=R((.18-.065*t)*Math.max(0,valuation(x)-x.bank));
  distress=x.bank<0?distress+1:0;
  const gap=Math.max(0,-x.bank-recovery),room=pledged&&y>=until?0:attached;
  let firmLoss=0,bail=0;
  const forbear=!!(town&&!rollover&&!town.foreign&&town.cap>42&&!x.failed&&distress>=2&&gap>room&&
      (gap-room)*.62>town.cap*.27&&x.cargo>65&&x.profit> -75);
  if(forbear)rollover=y;
  if(!forbear&&!x.failed&&distress>=2&&gap>room){
    x.failed=y;bail=attached?Math.min(attached,gap):0;call=bail;firmLoss=gap-bail;
    x.share=0;liShare=0;equityBook=0;x.bank=0;x.jobs-=100;x.publicShare=0;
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
  if(contract?.id==='pool'&&y<=2045){
    planFees=m(planFees+.6);protection=-.6;
    if(!job.secure&&aidCount<3){aidCount++;coverPaid=m(coverPaid+2.4);protection+=2.4}
  }
  const linOther=m(protection+earn(L.cash)-(x.strain9||0)*(x.skill?.45:1.15)-tuition-accident-(launch===y?2:0)+linDiv);
  settleFamily(L,y,x.control9===2?{...p,voucher:Math.min(2,p.voucher)}:p,t,x.home,x.rent,job.secure,job.pay+x.per,cost,linOther,sellLin);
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
  const zReturn=earn(Z.cash);
  Z.cash=m(Z.cash+zDiv+zReturn-bail);
  if(bail&&Z.cash<0){
    if(Z.claim>0){const add=-Z.cash;Z.cash=0;Z.claim=m(Z.claim+add);Z.book=m(Z.book+m(.55*add));Z.provision+=m(.55*add);Z.age=0;Z.badLast=y}
    else file(Z,y,p);
    guaranteeFailure=1;
  }
  settleFamily(Z,y,p,t,x.home,x.rent,zSecure,zpay+x.per,zcost,m(zProfit-zCost-accident),sellZ);
  reserve=m(reserve-grant+op.earmark);
  const shenLabor=(o.active&&y<=2045?2:1)+(x.fund<0?-1:0)+Math.sign(a)-(y>2045&&roll(15)<ai*.42?2:0);
  const sf=m(shenLabor+earn(oldS)-accident+x.per-.06*Math.max(0,-oldS));shen=m(shen+sf-optional8(oldS,sf));
  if(!nx&&y===2055){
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
  const used=micro?district.grant:other;
  reserve=m(reserve-used);x.jobs+=Math.floor(used/2);if(micro)aid+=district.publicTuition;
  // Matched insulation test: same private trajectory at the point of loss. An outside facility
  // takes only Lin's provisions and absorbs forced supply. Rent aid, wages and market shocks remain.
  if(nx){
   const rec=nx.close({y,x,t,ai,L,Z,shen,fixed,reserve,op,shift,job,liShare,firmValue:firmValue(),pledge:active?attached:0});
   shen=rec.shen;reserve=rec.reserve;aid=m(aid+rec.publicCost);
  }
  closeBank8(b,opt.isolate?{provision:0,help:L.help,sale:0}:L,Z,firmLoss,feedback,prop);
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
  if(!nx&&y>=2058)for(let j=0;j<3;j++){
    const access=j===0?(o.active?.12:.045):j===1?(shift&&shift<y?.1:o.coop?.05:0):x.share>50&&x.bank>0?.27:.1;
    const accessCost=(x.strain9||0)*[.09,.21,.03][j]+(j===1&&L.board||j===2&&Z.board)?.09:0;
    const prob=c((school[j]?.56:.26)+access+c((x.jobs-1000)/1500+(x.spend-100)/300,-.22,.14)+(child[j]?.15:0)-ai*(school[j]?.12:.33)-accessCost,.08,.97);
    child[j]=roll(6+j)<prob;
  }
  if(nx)nx.endYear({y,x,t,ai,L,Z,op,shift,job,liShare,firmValue:firmValue(),shen,fixed,zhBusiness,merged,venture,homes,school,child});
  b.tightSum+=t;b.priceSum+=x.home;totalJobs+=x.jobs;totalSpend+=x.spend;totalCargo+=x.cargo;
  liOnce||=+(L.bad&&L.good>=3&&L.cash>=3&&L.secure);zOnce||=+(Z.bad&&Z.good>=3&&Z.cash>=3&&Z.secure);
  if(opt.detail)hist.push({y,shen,childYear:y>=2058?child.slice():null,...(town?{town,cap:x.cap,demand:x.orders9,cargo:x.cargo,pop:x.pop,spend:x.spend,ai,accident,publicStake:x.publicShare,dividend:x.per}:{}),district,pulse,linPay:job.pay,linSecure:job.secure,linBoard:L.board,linOwner:L.owner,linOwedTerm:L.claim>0,linNet:m(L.cash-L.claim+(L.owner?x.home-L.principal:0)+liShare*firmValue()/100+(merged?0:.40*Math.min(venture,5))),linBack:!!(L.bad&&L.good>=3&&job.secure&&L.cash>=3),zBackNow:!!(Z.bad&&Z.good>=3&&Z.secure&&Z.cash>=3),zNet:m(Z.cash-Z.claim+x.share*firmValue()/100+zhBusiness),zBoard:Z.board,home:x.home,rent:x.rent,jobs:x.jobs,fund:x.fund,credit:m(t*100),forced:m(b.forced),loss:m(b.netProvision),
    invest:op.capex+aiCost,firmCash:x.bank,station:job.station,linCash:L.cash,linOwed:L.claim,mortgage:L.principal,sale:L.sale,lease:L.independent,
    help:L.help,linDefault:L.bad,linWrite:L.written,zCash:Z.cash,zOwed:Z.claim,zDefault:Z.bad,zWrite:Z.written,call:bail,
    linStake:m(liShare),zStake:m(x.share),zhBusiness,linGood:L.good,zGood:Z.good,zSecure:Z.secure,firmFailure:x.failed,school:school.slice()});
 }
 const firm=firmValue(),equity=m(liShare*firm/100);
 linAssets=m(L.cash-L.claim+(L.owner?x.home-L.principal:0)+equity+(merged?0:.40*Math.min(venture,5)));
 zAssets=m(Z.cash-Z.claim+x.share*firm/100+zhBusiness);
 const major=liShare>=10&&equity>=100;
 const drop=x.share===0&&zhBusiness===0&&zAssets<x.home;
 linLast=L.cash>=3&&L.secure&&L.good>=3;
 zLast=Z.cash>=3&&Z.secure&&Z.good>=3;
 stable=L.cash>=3&&L.secure&&L.good>=1&&linAssets>=0;
 city=!town?.stage&&x.cargo>88&&x.jobs>=1000&&x.fund>=0;
 lateGold=city&&stable&&shen>=o.before[0]&&linAssets>=o.before[1]&&zAssets>=o.before[2];
 const repeat111=!!(lateGold&&linLast&&L.owner&&zLast&&x.share>50&&x.bank>=600&&!x.failed);
 if(o.v111)lateGold=repeat111;
 legacyGold=lateGold&&!!o.win;
 if(!Number.isFinite(zAssets+linAssets+x.fund+x.bank+b.credit+reserve)||reserve<0||x.share+liShare+x.publicShare>100.01||L.written&&(!L.bad||!p.exit)||Z.written&&(!Z.bad||!p.exit))throw Error('asset invariant');
 const youth=nx?nx.finish():null;
 return {youth,shen,child,school,education,...(town?{town,rollover,municipal:+!!town.defaulted,receivership:+(town.stage===2),bankFail:+!!town.failed,restored:+(!!town.defaulted&&!town.stage)}:{}),district:micro?outcomes(homes,L.bad,opt.detail):null,lb:+!!L.bad,lr:+(!!L.bad&&linLast),zb:+!!Z.bad,zr:+(!!Z.bad&&zLast),major:+major,drop:+drop,
   lfree:+!!L.discharged,zfree:+!!Z.discharged,lsale:+!!L.firstSale,levict:+!!L.everLost,firm:+!!x.failed,
   guaranteed:+!!pledged,call:+!!call,guaranteeFailure,zrestart:+(zhBusiness>=100),linStable:+stable,lin3:+linLast,healthy:+city,
   repeat111:+repeat111,planFees,coverPaid,refiYear:L.refi,extYears:external,
   joint:+legacyGold,late:+lateGold,joint3:+(lateGold&&linLast&&zLast),losesControl:+(x.share<=50),
   below:+(linAssets<0),zhBelow:+(zAssets<0),linChild:+child[1],zChild:+child[2],linCash:L.cash,linValue:linAssets,zValue:zAssets,
   fore:b.foreSum,loss:b.lossSum,aid:b.aidSum,credit:b.tightSum*5,home:b.priceSum/20,invest,jobs:totalJobs/20,spend:totalSpend/20,
   cargo:totalCargo/20,fund:x.fund,linAid:L.helpYears,linLost:L.lostYears,linW:L.written,zW:Z.written,cert:+!!cert,port:+!!external,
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
  f.secure=h.steady;f.late=h.late;f.reset=2038;if(h.f)Object.assign(f,h.f,{cash:h.cash});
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
  f.secure=secure;f.late=late;f.reset=2038;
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
 const y=2042+i,t=b.credit,jobGap=c((x.jobs-1000)/1500,-.17,.095),spend=c((x.spend-100)*.005,-.12,.06),exp=x.cargo-88;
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
  const access=.82-(x.strain9||0)*(g<2?.13:.025)+.135*h.skill+.04*(g-1)+jobGap+(port?c(exp*.0013,-.08,.06):spend)+shock-pressure
      -aiRisk-(f.board?.068:0)-.055*t-Math.min(.12,.043*h.miss);
  const odds=c(access,.075,.968);
  const localNet=h.potential+(h.trained?.9:0),expected=localNet*odds+(1-odds)*.32;
  // Seek training first if its expected earnings gain covers time and tuition. No knowledge of next draw.
  let tuition=0,study=false,exam=false,away=false,moveFee=0;
  const branch=replay && replay.year===y && replay.id===1+(a+rotate)%N;
  const afterOffer=branch ? replay.future : seed;
  if(!h.skill&&h.attempts<3&&!h.foreign&&y<=2059){
   const publicOffer=o.training?(x.fund>=0?3:1):x.fund>=300?1:0;
   const publicGrant=Math.min(trainingPool-grant,4-publicOffer);
   const fee=m(4-publicOffer-publicGrant);
   const benefit=(.7+Math.max(0,.82-odds)*3.2)*Math.min(5,2061-y)*.70;
   const score=.85*(benefit-expected-fee)-.6+1.9*(h.ambition-.5)-h.caution*(f.cash<3?1:0);
   const offered=(fee===0||f.cash>=fee+1)&&draw(seed,u+1)<logistic(score)&&draw(seed,u+2)<(1-.68*(x.strain9||0))*(.18+.16*o.training+.05*Math.min(3,h.miss));
   if(branch && !offered)throw Error('replay requires a real offer');
   if(offered && (!branch || replay.accept)){
     h.attempts++;study=true;h.studies++;learning++;grant=m(grant+publicGrant);publicTuition+=publicOffer;tuition=fee;
     exam=draw(afterOffer,u+3)<.61+.17*h.ambition+.09*o.training-(f.board?.12:0);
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
  h.pay=m(pay);h.miss=secure?0:h.miss+1;
  const emergency=draw(afterOffer,u+11),bill=emergency<.02?7:emergency<.075?3:0;
  const familyCost=outlay[g]*Math.min(1,Math.max(0,pay-cost)/2);
  const other=m(.02*Math.max(0,f.cash-3)-(x.strain9||0)*(g<2?1.35:.35)-bill-tuition-moveFee-familyCost);
  settleFamily(f,y,policy,t,x.home,x.rent,secure,h.pay+x.per,cost,other,null);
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
 const years=Array(20).fill(0);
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
   if(had&&f.bad>=2042)years[f.bad-2042]++;
 }
 return {midPort,midPortN,midDock,midDockN,opening:years[0],ever,adult,now,same,mid,port,portN,high,low,midTier,firstWindow,everBoard,training,commute,owners,boughtFail,
        years,homes:detail?homes.map(h=>h.meta):null};
}
module.exports={levels,sectors,newHomes,market8,stepHouseholds,outcomes};

};
const mem={};function load(n){if(!mem[n]){const m={exports:{}};F[n](m,load);mem[n]=m.exports}return mem[n]}return kind==='credit'?load('./credit.cjs'):load("./model.cjs").simulate8}
