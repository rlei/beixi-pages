'use strict';
// Keep only the post-election balance when the year has two entries.
function closingYears7(h){
 return [...new Map(h.log.map(l=>[l.year,l])).values()].map(({year,s})=>({year,job:s.station,...linBalance7(s)}));
}
function distress7(h){
 const rows=closingYears7(h),end=rows.at(-1),s=h.s;
 if(end.worth>=0)return null;
 const first=rows[rows.findLastIndex(r=>r.worth>=0)+1].year;
 const broke=first<end.year&&end.cash<0;
 const owner=s.house==='自住房',debit=s.flow.repay;
 const status=broke?'林家面临清算':'林家资不抵债';
 const since=first===end.year?'今年净资产跌至零以下':first+' 年起资不抵债';
 const title=owner?(end.cash<0?'就算卖了房，也还不清':'房价跌破了欠款'):'租约还在，欠款越过了家底';
 const lost=rows.slice(-3).every(a=>a.job==='待业');
 const setback=s.track[9]==='out'&&lost?'2039 年，你把装卸包给了外地公司。'+(s.track[10]==='hire'?'第二年你又开了夜班，名单上却没有林川。':'')+'他连续三年没找到工作。':
   lost?'从 2039 年起，林川连续三年没找到工作。':s.station==='待业'?'今年林川又没找到工作。':'';
 const debitLine=debit&&end.cash<0?'2041 年，银行扣走了 '+debit+' 万周转款本息，欠款却留在了透支账上。':'';
 const bottom=owner?(end.equity>=0?'按市价卖房、还完房贷，能拿回 '+end.equity+' 万。':'房子按市价卖掉也不够还房贷。'):'';
 const gap=end.cash<0?(end.equity>=0&&owner?'可账上已经透支 '+-end.cash+' 万，还差 '+-end.worth+' 万。':'算上透支，林家还差 '+-end.worth+' 万。'):'搭上全部积蓄，还差 '+-end.worth+' 万。';
 return {title,lead:setback+debitLine+bottom+gap,status,since,first,broke,rows};
}
function story3(h){
 const s=h.s,first=h.log[9].s,flow=s.flow,rent=s.house==='长租房';
 if(s.civic&&(s.lin.bad||s.lin.firstSale||s.lin.board)){
   const f=s.lin,rows=closingYears7(h),last=rows.at(-1),first=f.bad||f.firstSale||f.everLost;
   const lead=(f.firstSale&&f.firstSale===f.bad?f.bad+' 年，卖房也没能还清欠款，林家申请了破产。':(f.firstSale?f.firstSale+' 年，房子被迫卖掉。':'')+(f.bad?f.bad+' 年，林家申请破产。':''))+
    (f.claim?'重组后还有 '+f.claim+' 万要还。':f.discharged?f.discharged+' 年，剩下的债免了。':f.bad?'这笔旧债已经还清。':'')+
    (f.board?'一家人还在借住。':f.owner?'家里现在住进了自己的房子。':'如今一家人靠租房过日子。');
   return {title:f.claim?'没结清的那本账':f.board?'信先寄到亲戚家':f.firstSale?'钥匙交回去的那天':'又能用自己的名字签约了',lead,rows,first,status:f.claim?'林家债务重组中':f.bad?'林家曾破产':f.firstSale?'林家失去住房':'借住'};
 }
 if(s.edition===7){const crisis=distress7(h);if(crisis)return crisis}
 const lean=h.log.filter(r=>r.d.flow&&!r.d.flow.secure).length;
 const cost=s.v111?cent(flow.pay-flow.cost-(flow.planFee||0)):flow.pay-flow.cost;
 const gap=s.v111&&flow.planFee?'扣掉日常开销、住房和'+(s.plan111.id==='pool'?'会费':'通勤费')+'，今年的工钱'+(cost<0?'还差 '+(-cost)+' 万。':cost===0?'刚好够用。':'还剩 '+cost+' 万。'):cost<0?'照今年的工钱，连住房和生活费都还差 '+(-cost)+' 万。':cost===0?'工钱付完生活费和住房，刚好见底。':'不算一次性收入，付完住房和日常开支，今年能存 '+cost+' 万。';
 const home=rent?'长租合同还剩一年。':'钥匙还在手里，明年的房贷也在等着。';
 if(s.edition===7&&s.cash<0&&(!s.civic||!rent)){
  const pos=linBalance7(s);
  return {title:'有房子，没现钱',lead:'林家的账户透支了 '+-s.cash+' 万。扣掉未还的房贷，房子还有 '+pos.equity+' 万净值。只要还住在这里，就不能拿这笔钱付下个月的账。'+gap};
 }
 if(s.cash<0)return {title:rent?'屋顶补好了，存折却见了底':'有了钥匙，还得借钱过年',lead:'四年前林家'+money(first.cash)+'。'+(flow.repay?'银行扣走了 '+flow.repay+' 万周转款本息。':'')+'如今已透支 '+(-s.cash)+' 万。'+gap};
 if(!flow.secure)return {title:s.station==='待业'?'码头没再叫林川上工':'船靠岸了，林川还在等电话',lead:'“明天去上班吗？”孩子问。林川把铃声开到最大。四年里，有 '+lean+' 年没能从年头干到年尾。'+home+gap};
 if(s.v111&&s.promises.includes('tender111')&&s.track[9]==='local')return {title:'股东名册上的维修队',lead:'三年前，合作社递上那份标书，拿一部分货款换了港企股份。股份是大家的，林家眼前能分到的现金却少了。'+home+gap};
 if(s.promises?.includes('patent'))return {title:'推开那扇卷帘门',lead:'当年你以林川的身份和工友开了维修铺。三年后，你又以周砚的身份投了他们的原型机。样机进了港，能不能换成股份，还得看今后。'+home+gap};
 if(s.coop&&s.track[9]==='local')return {title:'一份合同，两次签名',lead:'2036 年，林川在修理铺的出资单上签了字。三年后，你又以周砚的身份，把'+(s.edition===7?'维修订单':'十年的维修订单')+'交给了它。'+home+gap};
 if(hiredAway(s))return {title:'一张从邻港回家的车票',lead:'外运队今年有活。林川把回程票夹进钱包。这个月的家长会，还是得请爱人去。'+home+gap};
 if(rent)return {title:s.cash>=s.price?'攒够首付时，申购已经结束':'租约还剩一年',lead:'林川又翻出 2037 年的售房单。按那年的标准，'+(s.cash>=s.price?'现在付得起首付了。':'还差 '+(s.edition>=4?cent(s.price-s.cash):s.price-s.cash)+' 万才够首付。')+'这四年有 '+lean+' 年工时不足。'+gap};
 return {title:s.cash<3?'门上有了名字，存折却薄了':'同一扇门，四道身高刻痕',lead:'孩子又长高了。搬进新家四年，林川现在是'+s.station+'。'+(lean?'过去四年有 '+lean+' 年工时不足。':'这四年，他一直有稳定的工作。')+gap};
}
function prosperity(h){
 if(h.s.edition>=4)return prosperity4(h);
 const s=h.s,begin=start(3);
 // Model annual volume as constrained by both orders and effective capacity.
 const demand=88+(s.contract?12:-5)+(s.renew?42:0)+4*band(draw(s.seed,120));
 const cargo=Math.min(s.cap,demand),base=88;
 const zhou=(p,q)=>Math.round(p.share*.01*Math.max(0,p.bank-p.debt+q*12+p.cap*4));
 const equity=s.house==='自住房'?s.price+4:0;
 const lin=s.cash-s.loan+equity;
 let served=0,shen=35,inOffice=true;
 for(let t=0;t<3;t++){
  shen+=(inOffice?8:3)+band(draw(s.seed,125+t));
  if(inOffice){
   served++;
   if(s.votes[t].winner!==0){shen-=3;inOffice=false}
  }
 }
 const active=s.votes.every(v=>v.winner===0);
 const mayor=active?'连任市长':(2029+4*served)+' 年卸任，转做顾问';
 const rows=[
  {name:'沈岚',before:35,after:shen,was:'在任市长',now:mayor,child:'开局和现在都能负担进修'+(active?'，家庭仍有人担任公职。':'，家里已退出市政厅。')},
  {name:'林川',before:4,after:lin,was:'理货员 · 租房',now:s.station+' · '+s.house,child:'开局积蓄刚够学费。现在'+(s.cash>=7?'付得起学费，还能留出应急金。':s.cash>=4?'交完学费就凑不齐应急金。':'现金不够交学费，得申请资助或借款。')+(equity?'另有住房权益可留给孩子。':'没有自有住房。')},
  {name:'周砚',before:zhou(begin,base),after:zhou(s,cargo),was:'持股 56% · 控股',now:'持股 '+s.share+'% · '+(s.share>50?'控股':'未过半'),child:zhou(s,cargo)>0?'仍能继承股权，'+(s.share>50?'全数传给一人可保有控制权。':'单靠这份股份无法独自表决。'):'公司股权估值归零。'}
 ];
 const richer=rows.slice().sort((a,b)=>b.after-a.after);
 const good=cargo>base,work=s.jobs>=1000,safe=s.fund>=0;
 const verdict=good&&work&&safe?'货运增长，就业稳住了':!good&&!work?'货运没增长，工作也少了':good&&!work?'船运更忙，岗位却更少':good?'生意做大了，市政府却欠了债':'工作保住了，货运还没起色';
 return {cargo,base,rows,richer,verdict,equity};
}
function outlook(h){
 const s=h.s;
 if(s.edition>=4)return outlook4(h);
 if(s.edition!==3)return '';
 const {cargo,base,rows,richer,verdict,equity}=prosperity(h);
 const delta=(x,u='万')=>'<b class="'+(x<0?'neg':x>0?'pos':'')+'">'+(x?plus(x)+u:'持平')+'</b>';
 const line=(k,a,b,u)=>'<tr><th>'+k+'</th><td>'+a+'</td><td>'+b+'</td><td>'+delta(b-a,u)+'</td></tr>';
 const funds=rows.map((r,i)=>'<div class="family"><div class="face">'+portrait(i)+'</div><div><div class="row"><strong>'+r.name+'一家</strong>'+delta(r.after-r.before)+'</div><div class="wealth">'+r.before+' 万　→　'+r.after+' 万</div><div>'+r.was+' → '+r.now+'</div>'+(i===1?'<div>现金 '+s.cash+' 万 · 住房权益 '+equity+' 万</div>':'')+'<p><b>下一代</b>　'+r.child+'</p></div></div>').join('');
 const ratio=richer[2].after>0?'，约是'+richer[2].name+'家的 '+Math.round(richer[0].after/richer[2].after)+' 倍':'，'+richer[2].name+'家'+(richer[2].after<0?'已资不抵债':'净资产为零');
 const difference=richer[0].after-richer[2].after-(rows[2].before-4);
 const initialRatio=Math.round(rows[2].before/rows[1].before);
 const pastGap='开局周家净资产约为林家的 '+initialRatio+' 倍。';
 return '<div class="settle"><div class="subline"><span>家庭净资产估算</span><span>2030 年初 → 2041 年末</span></div><h2>'+richer[0].name+'一家最富'+ratio+'</h2><p>'+pastGap+'最富与最穷两家的金额差距'+(difference?'比开局'+(difference>0?'扩大':'缩小')+'了 '+Math.abs(difference)+' 万。':'与开局相同。')+'</p>'+funds+
 '<div class="cityResult"><div class="subline"><span>北汐市 · 城市账本</span><span>十二年变化</span></div><h2>'+verdict+'</h2><table><thead><tr><th>指标</th><th>开局</th><th>终局</th><th>变化</th></tr></thead><tbody>'+line('估算货运量',base,cargo,'')+line('年运力',100,s.cap,'')+line('岗位',1000,s.jobs,'')+line('市财政',1000,s.fund,'')+'</tbody></table><small>货运量和运力以万吨计，市财政以万计。</small><p>2040 年验收时，运力为 '+h.log[12].s.cap+' 万吨，'+(s.renew?'船东签了长约。':'船东只留了短单。')+'到 2041 年底，'+(s.fund<0?'市政府欠债 '+(-s.fund)+' 万。':'市财政还有 '+s.fund+' 万。')+'</p></div>'+
 '<details><summary>家庭财富、下一代和繁荣怎么估算？</summary><p>只算这局跟踪的资产，不计房价变化。沈岚家起初有 35 万，按每届公职净存约 6–10 万、卸任后顾问净存约 1–5 万计算，首次卸任另减 3 万。党派再次胜选不代表本人复职。</p><p>林家计算现金、已交首付和已还本金，再减周转款。修理铺利润和员工奖励只按到手收入计。周家只计港企股权，用持股比例乘以公司净现金、每万吨年运力折合 4 万和每万吨估算货运折合 12 万的总和，最低为零。股权不等于现金。</p><p>下一代只比较家庭能提供的资源。以 4 万学费和 3 万应急金为参照，假设股权由一名孩子继承，不预测孩子的收入或社会排名。</p><p>货运量估算取运力与订单需求中较小的一项。开局需求 88 万吨，首轮签约增加 12 万吨，丢单减少 5 万吨，后来长约再增加 42 万吨，市场另有上下 8 万吨波动。繁荣同时看货运、工作和市财政。以上均为游戏假设。</p></details></div>';
}
