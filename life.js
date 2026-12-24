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
 if(hiredAway(s))return job('邻港外运领班',5,'2035 年你带队去了邻港，本港的合同不再决定你的收入。');
 if(n>=9&&s.coop&&local)return job('合作社长期技师',7,'2036 年凑出来的修理铺拿到了十年维修合同。');
 if(n>=10&&s.renew===false){
  if(n===11&&s.track[11]==='workers')return job('返聘维修工',4,'员工持股方案新设的岗位，给了林川一份返聘合同。');
  if(s.skill)return job('上门维修',3,'船东只留了短单，维修证还能换来上门零活。',false);
  if(s.coop)return job('修理铺散工',1,'修理铺没拿到设备合同，主航线又旁落，只剩街坊的小活。',false);
  return job('待业',0,'船东只肯签短期合同。林川没有维修证，码头没留用他。',false);
 }
 if(n>=9&&out){
  if(s.skill)return job('设备巡检员',4,'装卸已经外包，林川凭维修证转做设备巡检。');
  if(n>=10&&s.track[10]==='hire')return job('夜班理货员',4,'2040 年增开的夜班让林川重回码头。');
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
function optionsFor(s,n,preview=false){
 if(s.edition>=4)return options4(s,n,preview);
 if(s.edition===3)return options3(s,n,preview);
 const p=baseChoices(s,n);
 if(s.edition===1)return p;
 const [a,b,c]=p.choices;
 const aid=s.auto===0;
 if(n===0){
  a.desc='市里补贴设备，港企出 260 万。运力立刻达标，180 人离岗。林川失去夜班，今后三年每年要用掉 1 万积蓄。';
  a.after='林川交回工牌。零工收入不够付房租和日常开销，2031 至 2033 年，家里每年要贴 1 万。';
  a.flag='林川待岗三年，家庭缺口合计 3 万';
 }
 if(n>=1&&n<=3&&aid){
  for(const o of p.choices){
   o.d.cash=(o.d.cash||0)-1;
   o.bill='待岗期间，林家今年的收支缺口为 1 万。'+(o.id==='grant'?'4 万补贴扣掉这笔钱，实际多存 3 万。':'这笔钱从林家积蓄里扣。');
  }
  if(n===1)b.after='4 万补贴到账，填上今年 1 万的缺口，还剩 3 万。林家没拿到免费学位。';
 }
 if(n===2){
  a.desc+=' 选长租则每年付 2 万。';
  b.desc+=' 长租每年也要付 4 万。';
  c.desc+=' 长租每年付 3 万。';
 }
 if(n===3 && aid)p.quote='选后还有一笔竞选开支。这一年，林家也得再用掉 1 万积蓄。';
 if(n===4){
  p.body=(aid?'当年交回去的工牌还挂在门房里。':'老班长在门口给你留了位置。')+'今年林家有 '+s.cash+' 万，离 '+s.price+' 万首付还差 '+(s.price-s.cash)+' 万。拿证能换来技术岗，离开本港就不能代表工友谈判。';
  if(!s.apprentice){
   let net=aid?(s.contract?1:-2):(s.contract?5:1);
   b.d.cash=net;
   b.desc=(aid?'原来的岗位已撤，只有临时工单。':'你还在原来的班组。')+(s.contract?'大船照常停靠，':'主航线去了邻港，')+'扣除今年开销，'+netText(net)+'。不会拿到维修证。';
   b.after=(net<0?'有两个月，林川一天活都没接到。':'到年底，林川把每一班的工钱记在本子上。')+'工友们推他做代表。';
  }
  c.d.cash=s.contract?4:7;
  c.desc=(s.contract?'主航线还在北汐，邻港只能给短途单。':'大船去了邻港，那里正缺司机。')+'离家一年能存 '+c.d.cash+' 万，没有维修证，明年不能在本港代表工友。';
 }
 if(n===5){
  if(!s.skill&&onCall(s)){
   let net=s.contract?1:-1;b.title='接下按天结算的散工';b.d.cash=net;b.d.station='临时理货员';
   b.desc='没有维修证，也没保住固定工作。今年'+netText(net)+'。公司取消夜班，省 100 万。';
   b.after='领班说，有活会来电话。夜班装卸组撤了，林川没拿到固定工时。';
  }
  c.d.cash=s.contract?4:6;
  c.desc='去邻港带外运队，今年净存 '+c.d.cash+' 万。北汐撤掉夜班。若不另签合同或开店，林川以后在邻港领工资。';
 }
 if(n===6){
  const pay=s.contract?10:6,net=hiredAway(s)?5:s.skill?7:s.union?4:onCall(s)?1:5;
  a.desc='现在拿出 3 万，'+(s.cash<3?'不够就透支。':'')+'按现有订单，明年净分 '+pay+' 万。日后周家可以把设备合同交给你们。';
  a.flag='明年可得 '+pay+' 万';
  b.d.cash=net;b.desc='今年净存 '+net+' 万，明年净存 '+secondPay(s)+' 万。工友筹不够钱，修理铺就开不成了。';
  c.desc='签约金 8 万，明年净存 2 万。回本港独家服务至 2037 年底。港企一共要支出 100 万，你也不能再开店。';
  c.d.station='港企签约工';c.d.employed=true;
 }
 if(n===7){
  const inc=secondPay(s),total=inc+s.cash,missing=Math.max(0,s.price+3-total),rent=rentFor(s),mtg=mortgageFor(s);
  p.body='今年'+(s.coop?'修理铺分给你':'扣完日常开支能存')+' '+inc+' 万。交房日手头共有 '+total+' 万，首付要 '+s.price+' 万。'+(total<s.price?'还差 '+(s.price-total)+' 万才够首付。':total<s.price+3?'付得起首付，但留不够 3 万应急金。':'买房后仍有 3 万以上的缓冲。');
  p.quote='2038 年起，房租每年 '+rent+' 万，买房每年还贷 '+mtg+' 万，其中 1 万是本金。首付借款另算。';
  a.d.cash=inc-s.price;a.block=total<s.price?'还差 '+(s.price-total)+' 万首付':'';
  a.desc='现在交 '+s.price+' 万，'+(a.block?'手头的现金还不够。':'交完剩 '+(total-s.price)+' 万。')+'未来四年共付 '+mtg*4+' 万房贷。';
  b.d.cash=inc+missing-s.price;b.d.loan=missing+1;b.block=missing?'':'已攒足首付和应急金，无需借款';
  b.desc=missing?'借 '+missing+' 万，交完首付保留 3 万。2041 年还本息 '+(missing+1)+' 万。港湾党若胜选，补贴先抵这笔款。':'银行只向首付或应急金不足的家庭开放周转款。';
  c.d.cash=inc-2;
  c.desc='交 2 万参加租户互助会，剩下 '+(total-2)+' 万现金。五年内不涨租，往后四年共付 '+rent*4+' 万房租，修缮工程新增 40 岗。';
  c.flag='首付仍在手里，现金和房产需分开算';
  for(let o of p.choices)o.bill='本年净收入 '+inc+' 万，'+(o===c?'扣掉互助金 2 万。':'扣掉首付 '+s.price+' 万。'+(o===b?'另借 '+missing+' 万。':''));
 }
 if(n>=8){
  for(let o of p.choices){
   const f=apply(s,o),job=jobFor(f,n),cost=housingCost(f),extra=o.d.cash||0,repay=n===11?s.loan:0;
   const net=job.pay-cost+extra;
   o.d.cash=net;o.d.station=job.station;o.d.secure=job.secure;
   o.d.flow={...job,cost,award:extra+repay,repay,net};
   o.bill=job.why+' 扣除基本生活费后有 '+job.pay+' 万，'+housingBill(f)+'。'+(extra+repay?'另领 '+(extra+repay)+' 万。':'')+(repay?'偿还周转款 '+repay+' 万。':'')+'林家本年净变动 '+plus(net)+' 万。';
   o.family='林川 · '+job.station+'　'+(s.cash+net<0?'年底透支 '+(-(s.cash+net))+' 万':net===0?'收支相抵':net<0?'动用 '+(-net)+' 万':'存下 '+net+' 万');
  }
  if(n===8)p.quote=hiredAway(s)?'周砚翻到外运队的名单，看见了林川的名字。':'财务总监把扩建设备的报价放在桌上。附件第一页就有林川的名字。';
  if(n===9){
   a.desc='运力增加 30 万吨，撤掉 160 个本地岗位。'+(s.union?'改造加补偿共 380 万，林家领 3 万。':'改造费 140 万，无赔偿。');
   p.body='明年船东按年运力 '+renewalLine(s)+' 万吨验收。'+(p.choices.some(o=>!o.block&&o.d.share)?'改造费超过现金时，银行注资 400 万，周家持股从 '+s.share+'% 降至 '+(s.share-6)+'%。下列变化已计入这笔钱。':'公司有 '+s.bank+' 万，每份报价都付得起。谁来干这份活，由你决定。');
  }
 }
 return p;
}

