'use strict';
function options4(s,n,preview){
 const page=optionPage(s,n),[a,b,c]=page.choices;
 if(n===0){
  page.body='北汐靠第七码头吃饭。船东要求港企在 2033 年底前把年运力从 100 万吨提高到 124 万吨，才肯把主航线留在这里。';
  a.desc='市里和港企共同出钱。最有把握抢到航线，整个夜班理货组将被撤掉。';
  b.desc='保住一部分夜班。财政补贴较高，运力可能仍然不够。';
  c.desc='港企自费检修，暂不裁员。要留住航线，以后还得扩容。';
 }
 if(n===1){
  page.body='收益分配法已表决通过。现在，工人代表和港企要你定下转岗方案。学费要 4 万，很多工人离不开手头这份工资。';
  page.quote='工会代表问，“给我个名额当然好。可去上课的这段时间，房租谁来付？”';
  a.desc='市里办校、招人。工人可以免学费学维修，脱产期间仍要自付生活费。';
  b.desc='低收入家庭先拿一笔钱，能缓解眼下的困难。工人学技术仍需自费。';
  c.desc='港企负担费用。工人可以一边实训一边接班，工时随订单浮动。';
 }
 if(n===2){
  page.body='离港十分钟的旧仓库即将腾空。地价指数现为 '+s.eco.land+'，开局为 100。卖地能增加财政收入，留地能保障住房或扩大货运。';
  page.quote='财政局长翻开地图。“等到年轻人搬走，再想卖这个价就难了。”';
  a.desc='市里出资建房，创造物业岗位。将来工人家庭的首付和租金更低。';
  b.desc='按当地地价卖地，增加财政收入。开发商建房后，周边工人买房和租房更贵。';
  c.desc='收取随地价变化的长租金，缓解货运拥堵。房价继续跟着人口和收入走。';
 }
 if(n===3)page.body='船东要求年运力至少 124 万吨，验收前已有 '+s.cap+' 万吨。签约能带来新货源和岗位。每年实际运了多少货，才决定能收多少港务费。';
 if(n===7){
  page.body='今天要先交 '+s.price+' 万首付，手上'+money(s.cash)+'。年底才结今年的工钱。'+(s.eco.pop<98?'人口流失压低了地价。买下后如果再跌，卖房可能还不清贷款。':'买房后房价仍会变动，借的本金不会随房价减少。');
  b.desc='补齐首付并留约 3 万应急金，2041 年一次还本付息。补贴优先抵债，房价下跌也要按原额还。';
 }
 if(s.edition>=5&&n===2){
  page.quote='“别忘了竞选承诺。明年若能连任，市里还得拿出 220–300 万买社区服务。”';
  if(s.law===2)a.desc+=' 刚用 240 万买了公股，建房后可能没有现金兑现竞选承诺。';
 }
 if(s.edition>=5&&n===3)page.quote='“拿到航线只是第一步。若港湾党连任，今晚还要从市政府拨出 220–300 万。”';
 if(s.edition>=5&&n===10){
  page.quote=s.cap>=renewalLine(s)?'“吨位够了。现在花钱多开一班，能给谁留下一份长久的工作？”':'“船东盯的是验收当天的吨位。年末拿利润添的设备，要到明年才能用。”';
  a.desc='扩容最快，租金高。货源不足时，多出来的运力会闲置。';
  b.desc='招人轮班，扩容较慢。以后每年都有夜班，林川多了一条回码头的路。';
 }
 if(n===8){
  page.body='周家持股 '+s.share+'%，港企'+money(s.bank)+'。'+(s.eco.publicShare?'市民基金还持有 12% 优先股。':'')+'船东下一次验收要看 '+renewalLine(s)+' 万吨的年运力，现在有 '+s.cap+' 万吨。';
  a.desc='让外部财团出钱，周家持股进一步稀释。即使以后回购，也未必能拿回控制权。';
 }
 if(s.edition===6)copy6(s,n,page);
 for(let o of page.choices){
  const res=annual4(s,n,o.id);
  Object.assign(o,res);
  if(n<4){
   o.bill='';
   if(n===0)o.after=(o.id==='robot'?'夜班组撤了。工人交还工牌，下个月起没有固定工资。':'一批夜班工人保住了工作。')+'港企年末运力 '+(s.cap+o.d.cap)+' 万吨。';
   if(n===1)o.after=['技校开始招生，工人有了免学费的名额。','低收入家庭收到了转型补贴，民办维修班仍然收费。','港企开放带薪实训，老工人有优先资格。'][page.choices.indexOf(o)];
   if(n===2)o.after='按当前地价，小户型首付约 '+(s.price+o.d.price)+' 万，年租约 '+o.d.eco.rent+' 万。交房前，报价仍会变化。';
   if(n===1){o.title=laws[s.law].name+' · '+o.title;o.after=laws[s.law].name+'成为长期制度。'+(s.law===2?'市民基金出资 240 万，持有港企 12% 优先股。':'')+o.after}
  }
  if(!o.block&&preview)estimate4(s,n,o);
 }
 return page;
}
function estimate4(s,n,o){
 // Enumerate possible project outcomes, economic shocks and the lowest
 // and highest hiring outcomes. No input from the actual pending draw.
 const states=[];
 for(let z=-2;z<=2;z++)for(let w=-2;w<=2;w++)for(const u of n>=4?[0,1]:[0]){
   states.push(settle4(s,n,o.id,z,w,u,1).d);
 }
 const metrics=n<4?['jobs','fund','cap','bank','price']:n<8?['cash','loan','jobs','bank','cap']:['bank','share','debt','cap','jobs','cash'];
 const spans=[];
 for(const k of metrics){
  const values=states.map(x=>x[k]||0);
  const lo=Math.min(...values),hi=Math.max(...values);
  if(lo===0&&hi===0||k==='price'&&n!==2)continue;
  const a=k==='cash'?Math.floor(lo):lo,b=k==='cash'?Math.ceil(hi):hi;
  const content=k==='price'?'约 '+(s.price+lo)+'–'+(s.price+hi)+' 万':lo===hi?(s.edition===6?(lo>0?'增加 ':'减少 ')+Math.abs(lo)+' '+(k==='share'?'个百分点':unit[k]):(lo>0?'增加':'减少')):b<=0?'减少 '+(-b)+'–'+(-a)+' '+unit[k]:a>=0?'增加 '+a+'–'+b+' '+unit[k]:plus(a)+' 至 '+signed(k,b);
  spans.push({k,lo,hi,content});
 }
 o.spans=spans;
 if(n===3||n===10){
  const win=states.map(x=>n===3?x.contract:x.renew);
  o.chances=(win.every(Boolean)?'预计能达标':win.some(Boolean)?'能否达标取决于施工进度':'预计达不到门槛')+'。';
  if(s.edition>=5&&n===3){
   const budgets=states.map(d=>s.fund+d.fund);
   if(Math.max(...budgets)<220)o.chances+=' 即使连任，兑现承诺后市政府也会欠债。';
   else if(Math.min(...budgets)<300)o.chances+=' 连任后市政府可能得借钱。';
  }
 }else if(n>=4&&states.some(x=>x.secure)){
  const projection=states[24];
  const f=n>=8?apply(s,{id:o.id,d:{...projection,eco:s.eco,station:s.station,cash:0,jobs:(projection.jobs||0)-projection.eco.service+s.eco.service,bank:(projection.bank||0)-projection.eco.op}}):s;
  const p=jobOdds(f,n,o.id).p;
  o.chances='林川全年都有工作的可能性'+(p>=.8?'较大':p>=.6?'偏高':p>=.42?'约一半':p>=.26?'偏低':'很小')+'。';
 }
}
function traces4(s,n,log){
 const x=(i,why)=>({year:2030+i,person:roles[i>>2].short,title:log[i+(i>>2)].title,why});
 const e=s.eco,years=log.filter(l=>!l.v);
 if(n===0)return [];
 if(n===1)return [x(0,s.auto===0?'夜班理货组失去了固定收入，工人转岗迫在眉睫。':'码头暂时保住了一些岗位，工会仍担心下一轮裁员。')];
 if(n===2)return [x(1,'企业税率 '+e.rate+'%，去年入库 '+e.tax+' 万。市财政现有 '+s.fund+' 万。')];
 if(n===3)return [0,1,2].map(i=>x(i,'年运力'+(years[i].d.cap?'增加 '+years[i].d.cap+' 万吨。':'没有增加。')+(i===2?'上年实际装卸 '+e.cargo+' 万吨。':'')));
 const rows=echoes(s,n,log);
 if(s.edition>=5&&n===9)rows.push(x(3,(s.contract?'主航线留在了北汐。':'主航线去了邻港。')+'明年验收要 '+renewalLine(s)+' 万吨，现有 '+s.cap+' 万吨。去年实运 '+s.eco.cargo+' 万吨。'));
 if(n===4)rows[1].why+='截至上届，林家累计领到市民分红 '+e.totalPaid+' 万。';
 if(n===7)rows[0].why='当时首付约 '+years[2].s.price+' 万。'+(years[2].s.price===s.price?'地价有波动，首付档位没变。':'人口和消费改变了地价，今天报价 '+s.price+' 万。');
 if(n===8)rows.unshift(x(1,'现行企业税率 '+e.rate+'%。'+(e.publicShare?'市民基金持股 12%，周家只剩 49%。':s.law===1?'自动化利润要分给市民。':'没有市民分红，企业有更多留存收益。')));
 if(n===10)rows[1].why='改造和再投资后年运力 '+s.cap+' 万吨，'+(s.cap>=renewalLine(s)?'已达到签约门槛。':'还差 '+(renewalLine(s)-s.cap)+' 万吨。')+'林川当年是'+s.station+'。';
 return rows;
}
function change4(s,t){
 if(t===1)return '你现在叫林川。'+(s.auto===0?'四年前，你在市政厅签字撤掉的夜班，正是你自己的。':'四年前，工会递交的夜班名单上有你的名字。你保住了工作。')+'家里'+money(s.cash)+'，历年市民分红共 '+s.eco.totalPaid+' 万。'+(s.training?'免费技校的名额还在。':s.apprentice?'当年设的学徒岗还在。':'如果想学维修，还得自费。');
 return '你接过周家的公章，成了周砚。2031 年你通过的「'+laws[s.law].name+'」还在生效。'+(s.eco.publicShare?'市民基金持股 12%，周家已失去绝对多数。':'周家目前持股 '+s.share+'%。')+(s.union?'集体合同规定外包要多付 240 万。':'没有集体合同，外包不必另付补偿。')+(s.coop?'修理铺正在等你发标。':'')+'港企目前'+money(s.bank)+'。';
}
function lawPage(){
 const plans=laws.map((l,i)=>'<button class="option" data-law="'+i+'"><span class="optLetter">'+'ABC'[i]+'</span><span><span class="optTop"><b>'+l.name+'</b>'+(past?.end.law===i?'<span class="mi">上局的选择</span>':'')+'</span><span class="optText">'+lawText(s,i)+'</span></span></button>').join('');
 $('#scene').innerHTML=actual(last())+sub('特别表决 · 收益分配法','2031 · 预算案前')+'<h1>新吊机挣的钱，归谁？</h1><p class="lead">去年港企经营利润 '+s.eco.profit+' 万，缴纳企业税 '+s.eco.tax+' 万。现在，议会要决定今后港企与全城居民怎样分配收益。</p><blockquote>“被机器换下来的工人，往后还能分到港口挣的钱吗？”</blockquote><div class="choices">'+plans+'</div><p class="footnote">三案互斥。税率与持股是法律条款，实际收入取决于以后每年的经营结果。</p>';
 document.querySelectorAll('[data-law]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.law;
  pop('2031 年 · 收益分配法','<h2>'+laws[i].name+'</h2><p>'+lawText(s,i)+'</p><p>通过后继续审议今年的转岗预算，两项决定一并在年末结算。</p>'+actionButtons('再想一想','通过法案'));
  choose(()=>advance(i));
 });
}
