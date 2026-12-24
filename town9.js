'use strict';
// The public sees a notice or a consequence. The full balance sheet opens after the letter.
function hearing9(x){
 const n=x.ward.filter(h=>h.f.late>0).length;
 return {pic:12,title:n?'星期五，银行提前关了门':'谁来给银行兜底？',
  body:(n?'有街坊没按时还上钱。行长把一沓催款单放到桌上。':'行长指着新码头的图纸。')+'“明年既要给工人办房贷，又要给港企留改造款。万一收不回来，谁补这个窟窿？”',
  choices:[
   {title:'由市政府给银行注资',desc:'银行愿意借钱给工人凑首付。市里现在得出钱，银行撑不住时还得再救一次。'},
   {title:'让本地股东补钱',desc:'市里暂时不用出钱，银行会收紧贷款。坏账太多，股东也可能赔不起。'},
   {title:'请外地银行入股',desc:'钱来得快，今后贷款却要由外地总行批。临时工更难借到钱，公司也得多付利息。'}
  ]};
}
const fiscal9=k=>k.stage===2?'预算托管':k.stage===1?'财政重整':k.first?'恢复自主':k.fund<0?'市政府欠债':'正常拨款';
const service9=k=>k.quality<60?'诊所提前关门，校舍年久失修':k.quality<77?'夜班公交减班':k.quality<86?'延后修缮':'公共服务正常';
const lender9=k=>['正常放款','贷款审核更严','银行下调贷款额度'][k.level];
function streetNote9(x,n,t,phase){
 if(!x.civic||!n||phase==='handoff')return '';
 const k=x.civic;
 let label='北汐晚报',msg='';
 if(phase==='hearing')return '';
 if(phase==='vote'&&!t){
  label='听证散会后';
  msg=['市政府已拨款 72 万。银行答应留出一笔钱，专门贷给买房的工人。','股东给银行追加了资金。银行开始严格审核贷款申请。','外地银行入股了，今后贷款由外地总行审批。'][k.policy];
 }else if(phase==='result'&&k.news)msg=k.events.at(-1);
 else if(phase==='year'){
  const f=x.lin;
  if(n===4)msg=k.stage?'市政府还欠着债，社区招人要先等预算批准。':k.foreign?'银行由外地总行审批贷款。没有稳定收入，借钱买房更难。':'';
  else if(n===7)msg=['当年市政府出钱救了银行。如今工人凑不齐首付，银行愿意多借一些。','当年银行由股东出钱增资。想借钱付首付，得有积蓄和稳定收入。','当年市长让出审批权，临时工很难靠周转款买房。'][k.policy];
  else if(n===8)msg=k.failed?'本地银行已由外地接管，贷款要重新谈。':k.foreign?'外地总行压低了改造贷款额度。':k.level?'银行开始复核账目，港企获批的改造款也会减少。':'';
  else if(n===9&&x.debt&&![14,15,16].includes(activeRules91))msg='公司拿到了贷款。2041 年要还 '+x.debt+' 万元本息。';
  else if(k.news&&k.year===2029+n)msg=k.events[0];
  else if(t===1&&f?.claim)msg='旧债暂时不计利息。还清之前，银行不肯再多借钱。';
  else if(k.stage===2)msg='预算由托管组审批，港企盈利时还要多交一笔钱。';
  else if(k.quality<77)msg=t===1?'末班车不等夜班，通勤得多花钱。':'道路失修，卡车进港慢了。';
 }else if(phase==='vote'&&k.stage)msg='预算受限。谁赢都只能兑现部分承诺。';
 if(!msg)return '';
 return '<div class="notice9"><b>'+label+'</b>'+msg+'</div>';
}
function bankTimeline9(rows){
 const last=rows.at(-1),first=rows[0];
 const events=rows.filter(k=>k.events.length);
 return '<div class="audit9"><div class="kicker7">北汐银行　/　内部档案</div><h3>谁收到了催款单？</h3>'+
 '<p>2033 年听证会选了「'+District9.labels[last.policy]+'」。'+(last.failed?last.failed+' 年，银行资不抵债，外地银行接手。':last.foreign?'本地柜台保留了，批贷款要等外地总行点头。':'本地银行保留了放贷权。')+'</p>'+
 '<label class="yearpick9">选一年查账 <select data-bankyear9>'+rows.map(k=>'<option value="'+k.year+'" '+(k.year===2041?'selected':'')+'>'+k.year+' 年</option>').join('')+'</select></label><div data-audit9>'+bankSheet9(rows.find(k=>k.year===2041)||last)+'</div>'+
 '<details><summary>从 '+first.year+' 到 '+last.year+' 年的危机记录</summary><ul class="chron82">'+events.map(k=>'<li><time>'+k.year+'</time><span>'+k.news+'</span></li>').join('')+'</ul>'+(events.length?'':'各年都按期结账。')+'</details></div>';
}
function bankSheet9(k){
 return '<div class="balance82"><b>'+fiscal9(k)+' · '+lender9(k)+'</b><br>'+service9(k)+'。市财政 '+k.fund+' 万。'+(k.news?'<br>'+k.news:'')+'</div>'+
 table6(['资产 · 万','金额','资金来源','金额'],[['家庭贷款',k.hh,'存款',k.deposit],['港企贷款',k.loan,'外部融资',k.wholesale],['市债',k.bond,'自有资本',k.cap],['现金',k.liquid,'',''],['合计',k.assets,'合计',cent(k.deposit+k.wholesale+k.cap)]])+
 '<p>这一年，98 户街坊中有 '+k.cases+' 户办了破产。银行的家庭贷款损失 '+k.homeLoss+' 万，市债损失 '+k.cityLoss+' 万，企业坏账 '+k.portLoss+' 万。</p>'+
 '<p class="footnote">家庭贷款含林家，表内只列本行承担的部分。损失为负表示收回了已计提的坏账。'+(k.outside?'接管方补入 '+k.outside+' 万。':'')+'</p>';
}
function record9(x,items){
 const k=x.civic;if(!k)return '';
 const years=items.filter(l=>l.s.civic?.year===l.year);
 return '<div class="report9"><b>'+fiscal9(k)+' · '+lender9(k)+'</b><p>'+service9(k)+'。'+(k.policy>=0?'2033 年听证决定「'+District9.labels[k.policy]+'」。':'')+'</p>'+
 (years.length?'<details><summary>街坊、住房与市政服务</summary>'+table6(['年份','破产户数','被迫卖房','公共服务'],years.map(l=>{const b=l.s.civic;return [l.year,b.cases,b.sale,b.quality]}))+
 '<p class="footnote">破产户数只算 98 户街坊。卖房另含林家。公共服务满分 100，恢复要靠逐年修缮。</p></details>':'')+'</div>';
}
function end9(x){
 const k=x.civic;if(!k)return '';
 const a=k.stage===2?['债权人的城市','投票站仍然开门。新政府的第一份预算，要先送给托管组。']:
 k.stage===1?['推迟的还款日','市政府争取到了延期还款。站牌上被划掉的末班车，还没有恢复。']:
 k.defaulted?['重新亮起的路灯','北汐走出了托管。下一份预算，终于又由市议会决定。']:
 k.failed?['换了招牌的银行','老股东的股份清零了。原来的存折还能用，贷款却要等外地批。']:
 x.eco.cargo>108&&x.eco.pop<95?['港口忙了，老街空了','码头的灯亮了一整夜，老街却有越来越多的空房。']:
 ['旧街上的新账','选举结束，银行还在等每个月的还款。'];
 return '<div class="report9"><b>'+a[0]+'</b><p>'+a[1]+'</p><p>街坊中有 '+x.ward.filter(h=>h.f.bad).length+' 户办过破产。'+service9(k)+'。</p></div>';
}
function home9(h){
 const x=h.s,f=x.lin;
 return '<p>2037 年末手头 '+h.log[9].s.cash+' 万，2041 年末 '+x.cash+' 万。'+(f.owner?'房贷剩 '+f.principal+' 万。':f.firstSale?f.firstSale+' 年房子被迫出售。':'')+(f.claim?'债务重组后还欠 '+f.claim+' 万。':'')+'</p>'+
 table6(['年末','工资扣除生活费后','住房','现金变化'],h.log.filter(r=>r.d.flow).map(r=>[r.year,r.d.flow.pay,r.d.flow.cost,plus(r.d.cash)]))+
 '<p class="footnote">金额单位为万。变化含分红、周转款、额外开支、还款和住房处置。选举补助另记。</p>';
}
function lastLetter9(o,r){
 if(!o.bank9)return '';
 const t=r.town,z=r.hist.at(-1);
 const result=t.stage===2?['债权人的城市','又换了市长。议会散场后，拨款单仍要送到托管组。']:
 z.cargo>105&&z.pop<95?['港口忙了，老街空了','货船挤满航道。沿街的铺子，却只剩下几扇亮着灯的门。']:
 t.defaulted&&!t.stage&&t.quality>=77&&r.healthy?['共同复兴','预算重回议会，夜班车也回来了。码头和老街一起熬过了停摆。']:
 r.hist.filter(h=>h.town.quality<60).length>=10?['失去的十年','十多个开学季，老校舍的屋顶都在漏雨。年轻人陆续去了对岸。']:
 r.zValue>1300&&r.linValue<4&&z.cargo>105?['两个北汐','股息寄到了海边的大宅，工人还在打听哪间屋子肯短租。']:
 ['码头尽头的站牌',t.quality>=77?'下了夜班，还能赶上回家的公共汽车。':'末班车越来越早。工友们合伙包车回家。'];
 return '<div class="report9"><b>'+result[0]+'</b><p>'+result[1]+'</p></div>';
}
