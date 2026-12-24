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
 if(s.edition>=5&&law===2)return '市政府出资 240 万买下港企 12% 优先股，原股东降至 49%。保留 20% 企业税。到 2041 年，公股股息全部发给居民。之后留四分之一办培训、助学。亏损时停分，市财政连年欠债时可折价卖股。';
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
const isStable4=s=>!s.lin?.claim&&!s.lin?.board&&s.flow.secure&&s.cash>=3&&s.loan===0&&s.flow.pay+(s.eco?.per||0)>=s.flow.cost+(s.flow.planFee||0);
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
 const purchasing=100+.72*wage-.98*(e.rent-3)*3+e.per*8+(s.union?1:0)+(s.training?1:0)-strain*7+climate*.35-(k?.pain||0)-t*3;
 const spend=cent(clip(.55*e.spend+.45*purchasing*e.pop/100,55,132));
 const move=clip(.052*wage+.038*(spend-100)-strain*1.12-.18*(e.rent-3)+w*.22,-3.3,1.35);
 const pop=cent(clip(e.pop+move,65,112));
 const land=cent(clip(.57*e.land+.43*(100+1.55*(pop-100)+.60*(spend-100)+.35*wage-8*bad-9*t-1.6*(k?.listed||0)),48,142));
 const home=cent(clip(3*base*(.55+.45*land/100)*(1-Math.min(.28,.019*(k?.listed||0)+.10*t)),23,96));
 const quote=round(home/3),rent=clip(round(home/18),1,6),mtg=clip(round(home/15),2,7);
 // The reservation quote at the end of 2036 is locked for the purchase.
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
 const levy=law===1?round(taxable*automation*.35):0;
 // Secondary sales transfer preferred dividends to the new owners. They
 // do not change operating profit or the number of common shares.
 const issued=s.refounded?0:law===2?12:0;
 const publicShare=(k&&n>1||s.edition>=5&&n>=12)?e.publicShare:issued;
 const preferred=round(Math.max(0,profit-tax)*issued/100);
 const publicPay=issued?round(preferred*publicShare/issued):0;
 const earmark=s.edition>=5&&n>=12?cent(publicPay/4):0;
 const pool=levy+publicPay-earmark,per=cent(pool/pop);
 const remaining=profit-tax-levy-preferred;
 const privatePay=round(Math.max(0,remaining)*.22);
 const founder=s.share+(d.share||0);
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
 const budget=round(tax+dues-14+.85*(spend-100)+.35*(land-100)+.48*(pop-100)-interest-12*layoff);
 d.fund=(d.fund||0)+budget;
 const locked=n===7?e.home:e.market;
 const transfers=n>=8&&s.cash<0?cent(Math.min(1,-s.cash*.06)):0;
 d.cash=cent((d.cash||0)+per-transfers);
 if(d.flow)d.flow={...d.flow,net:d.cash,dividend:per,interest:transfers};
 const scars=clip(e.scars+(s.cash+d.cash<0?1:-1),0,4);
 d.eco={pop,spend,home,land,cargo,world,region,local,service,climate,profit,tax,levy,pool,per,publicShare,rate,
  totalTax:e.totalTax+tax,totalPaid:cent(e.totalPaid+per),totalPool:e.totalPool+pool,
  zhouDiv:cent(e.zhouDiv+familyPay),founder,priceBase:base,rent,mtg,principal:n===7?s.price:e.principal,market:locked,
  transfers,reinvest:capex+e.reinvest-32*reinvest,capex,budget,interest,scars,
  hardship:e.hardship+Number(s.fund+d.fund<0),signal:Math.round((spend-100)*2+(pop-100)*3),loss:e.loss+Number(profit<0),
  fixedRent:n===7?e.rent:e.fixedRent,fixedMortgage:n===7?e.mtg:e.fixedMortgage,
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
// The down payment locks the price; each year 2038–41 retires one unit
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
