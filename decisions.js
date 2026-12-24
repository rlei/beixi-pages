'use strict';
function resolveYear(s,n,id,z,u,change={}){
 let d={},after='',bill='';
 const j=Math.sign(z);
 if(n===0){
  if(id==='robot')d={jobs:-180+15*z,cap:32+3*z,fund:-240+20*z,bank:-260+20*z,auto:0,station:'待岗',employed:false};
  if(id==='mixed')d={jobs:-60+10*z,cap:18+2*z,fund:-360+20*z,bank:-160+15*z,auto:1};
  if(id==='slow')d={cap:6+z,bank:-80+10*z,auto:2};
  after=d.auto?'林川的工牌还能用。':'林川交了工牌，下个月起没有固定工资。';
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
  after='小户型首付定在 '+f.price+' 万。2038 年起，长租每年 '+rentFor(f)+' 万，买房每年还贷 '+mortgageFor(f)+' 万。';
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
   after='维修证到手了。学校把简历送进港口，能否拿到正式工牌，还得等下一轮招聘。';
  }else if(id==='repair'){
   d={cash:-3+j,coop:true,station:'合作社股东',jobs:30+5*z,cap:4+z,employed:true,secure:false};
   after='工友把名字写上股东册。第一年要垫房租、买工具，明年的订单还没着落。';
  }else{
   const level=workYear(s,n,id,u);
   let net=wages(s,n,id,z,level,d);
   if(id==='work'&&s.apprentice){d.skill=true;d.employed=true;after='实训结束，拿到了维修证。'}
   if(id==='union'){d.bank=-120+10*z;d.union=true;after='夜班保住了。公司以后外包，必须给工友补偿。'}
   if(id==='lead'||id==='route'){d.bank=100+10*z;d.jobs=-80+10*z;if(id==='route')d.cap=-6+z;after='夜班撤了。'+(id==='route'?'外运队在邻港接活。':'港企节省了一笔夜班开支。')}
   if(id==='overtime'&&level===2)net+=1;
   if(id==='bonus'){d.exclusive=true;d.bank=-100-10*z;net+=3+j;after='拿到签约金，明年的工钱也被合同锁住了。'}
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
     after='首付 '+s.price+' 万已转为房屋权益。'+(d.loan?'借了 '+principal+' 万，2041 年到期本息 '+d.loan+' 万。':'没有额外借款。');
    }
   }
   if(!after){after=bill;bill=''}
  }
 }
 if(n===8){
  if(id==='sell'){d={bank:480+40*z,share:-8};after='新股东拿走两个董事席位。周家失去了绝对多数。'}
  if(id==='loan'){d={bank:380+20*z,debt:440+20*z};after='借款到账，2041 年到期本息 '+d.debt+' 万。'}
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
  after+='周家持股 '+(s.share+(d.share||0))+'%。'+(s.debt?'港企还清本息 '+s.debt+' 万。':'');
 }
 if(n>=8){
  for(const [k,v] of Object.entries(change))d[k]=(d[k]||0)+v;
  const f=apply(s,{id,d});
  bill=companyYear(s,n,id,z,workYear(f,n,id,u),d);
 }
 return {d,after,bill};
}
function optionPage(s,n){
 const page=baseChoices(s,n),[a,b,c]=page.choices;
 const set=(o,title,desc,block='')=>{o.title=title;o.desc=desc;o.block=block;delete o.flag};
 if(n===0){
  page.quote='工会递来一张夜班名单。“市长，机器进来以后，这些人明天去哪儿？”';
  set(a,a.title,'市里和港企共同出钱。最有把握留住主航线，林川所在的夜班组会撤掉。');
  set(b,b.title,'少裁一些人，保住林川的工作。市财政负担更重，运力可能仍然不够。');
  set(c,c.title,'企业自费检修，暂不裁员。要留住航线，以后得想办法扩容。');
 }
 if(n===1){
  set(a,a.title,'市里办校、招人。林川能免学费，脱产期间家里得自己扛。');
  set(b,b.title,'现金先到低收入家庭手里。想学技术，仍得自费。');
  set(c,c.title,'港企承担开支。林川可以边学边找班上，有机会少动用积蓄。');
 }
 if(n===2){
  set(a,a.title,'市里补贴建房，首付和租金都会降低，还能创造物业岗位。');
  set(b,b.title,'卖地能增加财政收入，林家今后买房和租房都会更贵。');
  set(c,c.title,'收取租金，缓解货运拥堵。附近的住房门槛维持原样。');
 }
 if(n===3){
  page.body='船东要求年运力达到 124 万吨。现在有 '+s.cap+' 万吨。签下来，市里收税，码头招人。没签成，本港也会丢掉一批工作。';
  page.quote='“明天就验收。赶工能增加多少运力，工头也只能报个大概。”';
  set(a,a.title,'建设费由市政府承担。扩容最多，签约的税收也未必能补回支出。');
  set(b,b.title,'用港企现金扩容，市里少出钱。工程进度会影响验收。');
  set(c,c.title,'不再扩建，按现有运力验收。签约或丢单的影响由全城承担。');
 }
 if(n===4){
  page.body='林家'+money(s.cash)+'，买房要交 '+s.price+' 万首付。'+(s.contract?'主航线还在，码头正在招人。':'主航线去了邻港，本港工时缩短。')+'没活干也得付生活费。';
  set(a,a.title,(s.training?'免费名额还在。':'民办班要交学费。')+'今年靠积蓄生活，证书能提高日后应聘技术岗的机会。');
  set(b,s.apprentice?'申请带薪学徒岗':s.auto===0?'回码头等活':'留在理货班',s.apprentice?'实训可以拿证，实习工时看订单。':'熟悉班组，能争取谈判资格。没活干就只能动用积蓄。');
  set(c,c.title,(s.contract?'邻港的长途单不多。':'邻港接下了主航线，正在招人。')+'离家谋生，明年不能在本港代表工友。');
 }
 if(n===5){
  page.body='公司打算撤掉夜班。本港在岗工人和本地技校代表可以出面谈判。带头的人要放弃一部分工钱，换取将来外包时的补偿。';
  set(a,a.title,'保留夜班，公司承担开支。集体合同能降低断工风险，也给今后的裁员设了代价。',s.employed?'':'上一年没有本港工位或本地培训资格');
  set(b,s.skill?'竞聘维修组长':'争取计件合同',s.skill?'有证能优先面试，仍可能只能接散工。夜班将撤掉。':'按件领钱，订单少就挣得少。夜班将撤掉。');
  set(c,c.title,'去邻港带外运队。本港少了熟手，撤班还会损失运力。');
 }
 if(n===6){
  page.body='工友凑钱开维修合作社，只差你这份启动金。港口几年后要招标。到时候，你愿不愿意把合同交给今天的自己？';
  set(a,a.title,'垫钱开铺，明年才有机会分成。将来周家多一个本地选择。现金不够就要透支。');
  set(b,'多接点活','有活就多挣一点。没有合同保底，没活干就得吃老本。工友也凑不齐开店的钱。');
  set(c,'签独家服务合同','港企预付签约金，能缓解眼下的压力。明年收入受限，工友也开不成店。');
 }
 if(n===7){
  page.body='今天要先交 '+s.price+' 万首付。手上'+money(s.cash)+'，今年工钱年底才结。买房能积累房屋权益，现金太少又经不起断工。';
  page.quote='从明年起，长租每年 '+rentFor(s)+' 万，房贷每年 '+mortgageFor(s)+' 万，其中 1 万转为本金。';
  set(a,a.title,'动用现有积蓄，不增加周转款。年末要是缺工，现金可能见底。',s.cash<s.price?'现有现金距首付还差 '+(s.edition>=4?cent(s.price-s.cash):s.price-s.cash)+' 万':'');
  set(b,b.title,'借钱补齐首付并留一笔应急金。到期本息要在 2041 年一次还清，补贴会优先还款。',s.cash>=s.price+3?'已有足额首付和应急金，不能申请':'');
  set(c,'签五年长租约','交互助金，修好漏雨的屋顶。留住现金、增加修缮岗位，放弃这届的买房目标。');
 }
 if(n===8){
  page.quote='财务总监问，“您愿意用多少股份，换明年的改造费？”';
  set(a,a.title,'换来一大笔资金，周家会失去绝对控股权。最后一年可以回购。');
  set(b,'向银行借款','保住持股比例，2041 年连本带息归还。');
  set(c,c.title,'今年只承担正常经营盈亏。明年若付不起改造费，银行会要求入股。');
 }
 if(n===9){
  page.body='船东明年验收，门槛是 '+renewalLine(s)+' 万吨。改造费超过公司现金，银行会注资并拿走部分股份。'+(s.coop?'林川的修理铺也来投标了。':'没有本地合作社来投标。');
  set(a,a.title,'扩容快，本地工作大减。'+(s.union?'要按集体合同赔偿，林家也能分到钱。':'没有集体合同，工人拿不到补偿。'));
  set(b,b.title,'前期花钱较多，保留原班人马，持证技师有更多机会。');
  set(c,c.title,'扩容慢一些。给本地工友长期订单，林家能分到钱。',s.coop?'':'2036 年工友没凑够钱，修理铺没有开成');
 }
 if(n===10){
  page.body='现在年运力 '+s.cap+' 万吨，达到 '+renewalLine(s)+' 万吨就能签长约、招人、增加税收。否则只能接短单，还得缩减岗位。';
  page.quote='“最后一个月，租设备来得快，工人更想要一份稳定的工作。”';
  set(a,a.title,'扩容最快，租金高，码头不用额外招人操作。');
  set(b,b.title,'招人轮班，扩容较慢，林川也有机会重新拿到工牌。');
  set(c,c.title,'不付赶工费。按现有运力接受验收。');
 }
 if(n===11){
  page.body=(s.debt?'港企今天要还本息 '+s.debt+' 万。':'港企没有到期贷款。')+'周家现在持股 '+s.share+'%，超过一半才能独自表决。'+(s.loan?'林家也要还 '+s.loan+' 万周转款。':'');
  page.quote='工人们正为大选布置投票站。今天，两家都要先还债，再结算全年的收支。';
  set(a,'由公司回购股份','公司出钱，周家持股上升。资金不足会透支。');
  set(b,b.title,'员工拿到董事席位，增开岗位，林家也有一份工龄奖励。周家持股下降。');
  set(c,c.title,'持股不变。结清到期款项，经营盈亏仍会影响现金。');
 }
 return page;
}
function options3(s,n,preview=false){
 const page=optionPage(s,n);
 for(const o of page.choices){
  Object.assign(o,resolveYear(s,n,o.id,band(draw(s.seed,n)),draw(s.seed,30+n)));
  if(!preview||o.block)continue;
  const outcomes=[];
  for(let z=-2;z<=2;z++)for(const u of [0,.996]){
   outcomes.push(resolveYear(s,n,o.id,z,u).d);
  }
  const spans=[];
  for(const k of Object.keys(names)){
   let vals=outcomes.map(d=>d[k]||0);
   let lo=Math.min(...vals),hi=Math.max(...vals);
   if(k==='cash'&&n>0&&n<4&&s.auto===0){
    const fixed=1-Math.sign(band(draw(s.seed,60+n)));
    lo+=fixed-2;hi+=fixed;
   }
   if(lo===hi&&!lo)continue;
   const content=lo===hi?(lo>0?'增加':'减少'):hi<=0?'减少 '+(-hi)+'–'+(-lo)+' '+unit[k]:lo>=0?'增加 '+lo+'–'+hi+' '+unit[k]:plus(lo)+' 至 '+signed(k,hi);
   spans.push({k,lo,hi,content:n===2&&k==='price'?'约 '+(s.price+lo)+'–'+(s.price+hi)+' 万':content});
  }
  o.spans=spans;
  const shifts=outcomes.map(x=>x.secure);
  if(n>=4&&shifts.includes(true)){
   const f=n>=8?apply(s,{id:o.id,d:outcomes[4]}):s;
   const rate=jobOdds(f,n,o.id).p;
   o.chances='林川全年都有工作的可能性'+(rate>=.8?'较大':rate>=.6?'偏高':rate>=.42?'约一半':rate>=.26?'偏低':'很小')+'。';
  }
  if(n===3||n===10){
   const win=outcomes.map(x=>n===3?x.contract:x.renew);
   o.chances=(win.every(Boolean)?'预计能达标':win.some(Boolean)?'能否达标取决于施工进度':'预计达不到门槛')+'。';
  }
 }
 return page;
}
function echoes(s,n,log){
 const years=log.filter(r=>!r.v);
 const x=(i,why)=>({year:2030+i,person:roles[i>>2].short,title:years[i].title,why});
 const back=(i,k)=>years[i].d[k]||0;
 const first=()=>x(0,s.auto===0?'本港减少 '+(-back(0,'jobs'))+' 个岗位。林川失去固定收入，得靠散工补贴家用。':'林川保住了理货班。港口新增 '+back(0,'cap')+' 万吨年运力。');
 const lane=()=>x(3,s.contract?'主航线在本港，本地工时更足。':'主航线去了邻港，那里的货运队更缺人手。');
 const housing=()=>x(2,'首付定在 '+s.price+' 万。长租每年 '+rentFor(s)+' 万。');
 const bargain=()=>x(5,s.union?'集体合同规定外包要另付 240 万补偿。':hiredAway(s)?'林川在邻港接活，本地招标影响不到他的工作。':'夜班撤了，没有集体合同，外包时不用赔偿。');
 const shop=()=>x(6,s.coop?'修理铺开成了，可以争取订单和分成。':s.exclusive?'上次提前拿了签约金，2037 年收入受限。修理铺没开成。':'加班没有换来长期合同，修理铺也没开成。');
 switch(n){
 case 0:return [];
 case 1:return [first()];
 case 2:return [x(1,'当年市财政支出 '+(-back(1,'fund'))+' 万，现在'+money(s.fund)+'。'+(s.auto===0?'林家待岗，住房支出会影响他们能否留在本地。':''))];
 case 3:return [0,1,2].filter(i=>back(i,'cap')||i===2).map(i=>x(i,back(i,'cap')?'年运力增加 '+back(i,'cap')+' 万吨。':'没有扩容，年运力仍为 '+s.cap+' 万吨。'));
 case 4:return [first(),x(1,s.training?'技校名额能省下 4 万学费。':s.apprentice?'有带薪实训的优先资格。':'林家已领过补贴，维修班要自费。'),lane()];
 case 5:return [lane(),x(4,'目前是'+s.station+'。'+(s.skill?'有维修证，竞聘更有把握。':s.employed?'能代表工友，申请技术岗比较吃力。':'不具备本地谈判资格。'))];
 case 6:return [lane(),x(5,'林家上一年结余变动 '+plus(back(5,'cash'))+' 万。'+(s.union?'集体合同能降低断工风险。':hiredAway(s)?'开店或签独家合同，就得离开外运队。':'没了夜班，今后接活更看订单。'))];
 case 7:return [housing(),shop()];
 case 8:return [bargain(),x(7,'林家'+housingBill(s)+'。'+(s.loan?'还有 '+s.loan+' 万到期本息，断工会影响还款。':'以后每年都要靠收入付这笔钱。'))];
 case 9:return [bargain(),shop(),x(8,'港企现在'+money(s.bank)+'，改造费超过这个数就会被迫让股。')];
 case 10:return [x(8,s.debt?'明年须归还 '+s.debt+' 万。':'明年没有到期的定期贷款。'),x(9,'运力增加 '+back(9,'cap')+' 万吨，'+(s.cap>=renewalLine(s)?'已达到签约门槛。':'还差 '+(renewalLine(s)-s.cap)+' 万吨才够。')+'林川当年是'+s.station+'。')];
 case 11:return [x(8,'当时周家持股 '+years[8].s.share+'%。'+(s.debt?'今年要先还 '+s.debt+' 万。':'未借定期贷款。')),x(10,(s.renew?'长约':'短单')+'结算后，公司现金变化 '+plus(back(10,'bank'))+' 万。林川当年是'+s.station+'。')];
 }
}
