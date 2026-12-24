'use strict';
// The archive and the active ending share this read-only entry. Do not copy
// a fifth-edition projection over the original household's saved history.
function letterEntry(code){
 if(/^BX[67]-/.test(code))return envelope6(code);
 if(code.startsWith('BX4-'))return '<button class="plain stretch preview5" data-recast="'+code+'">用这局的选择试算第五版</button><small>保留原存档。验收线改为 165 万吨，房贷按签约报价扣款。</small>';
 if(!code.startsWith('BX5-'))return '';
 const more6=typeof try6==='function'?try6(code):'';
 return more6+mailCover5(code);
}
function mailCover5(code){
 return '<div class="postbox"><button class="mail5" aria-expanded="false" data-letter="'+code+'"><span class="mailIcon" aria-hidden="true"><svg viewBox="0 0 74 52"><path fill="#fff9dc" stroke="currentColor" stroke-width="2" d="M2 3h70v46H2z"/><path fill="#f3e7c2" stroke="currentColor" stroke-width="2" d="m2 49 35-27 35 27z"/><path fill="#fff4d8" stroke="currentColor" stroke-width="2" d="m2 3 35 26 35-26z"/><circle cx="37" cy="27" r="9" fill="#b8442d"/><path d="M32 29h10m-5-7v8m-3-5h6" stroke="#fff1cd" stroke-width="1.7"/></svg></span><span><small>北汐邮局　2061 年冬</small><b>致二十年前的你</b><span class="openLabel">拆开这封信</span></span><span class="mark5" aria-hidden="true">北 汐<br>20 61<br>邮 政</span></button><div class="letter5" hidden></div></div>';
}
function dock5(y){
 const night=y.x.fund<0,sky=night?'#435468':'#386670',sea=night?'#203549':'#214758';
 let city='',boxes='',water='';
 for(let i=0;i<34;i++){
  const h=12+(13*i%33),left=i*17;
  city+='<rect x="'+left+'" y="'+(98-h)+'" width="15" height="'+h+'" fill="#253b4c"/>';
  for(let j=0;j<h-5;j+=7)if((i+j)%5<(night?1:3))city+='<path stroke="#d4b377" stroke-width="2" d="M'+(left+2)+' '+(94-j)+'h4m3 0h3"/>';
 }
 for(let i=0;i<6;i++)for(let j=0;j<((y.x.eco.cargo>120?2:1)+(i%2));j++)boxes+='<rect x="'+(229+i*23)+'" y="'+(96-j*10)+'" width="22" height="9" fill="'+['#a64433','#d98b4f','#56838b','#e2c47d'][(i+j)%4]+'"/>';
 for(let i=0;i<43;i++)water+='<path stroke="'+(i%3?'#718990':'#efb374')+'" d="M'+(i*67%530)+' '+(123+i*13%29)+'h'+(5+i*7%25)+'"/>';
 const crane=(x,k)=>'<g transform="translate('+x+' 0) scale('+k+' 1)" stroke="#192e3d" stroke-width="4" fill="none"><path d="M0 113 12 51h9l12 62M4 88h25M-11 53H93M-11 59H93M0 52l16-34 61 34M16 20v33M11 68h14"/><path d="M85 59v24m4-24v24" stroke-width="1"/><path d="M77 83h21" stroke="#e9b86c"/></g>';
 return '<svg class="dock5" viewBox="0 0 560 154" role="img" aria-label="二十年后的北汐港。暮色中，货船驶过第七码头。"><rect width="560" height="154" fill="'+sky+'"/><path fill="#ebaa75" d="M0 74h560v39H0z"/><path fill="#c78566" d="M0 62h560v12H0z"/><circle cx="362" cy="57" r="29" fill="#ffdd9e"/><path d="M40 23h86v5H63m304 15h132m-244 7h30M151 36h36" stroke="#c8c0a3" stroke-width="3"/><g stroke="#f8eaca" stroke-width="2" fill="none"><path d="m285 23 7 4 7-4m-36 11 5 3 5-3m42 2 5 3 5-3"/></g>'+city+'<rect y="98" width="560" height="56" fill="'+sea+'"/>'+crane(52,1.3)+crane(131,.9)+crane(477,-1.2)+'<path fill="#152938" d="M0 106h179v12H0zm433-3h127v17H433zM197 105h216l-12 14H211z"/><path fill="#df7550" d="M206 114h198l-4 5H211z"/><path fill="#e7d9b6" d="M370 105V82h7v-8h8v8h8v23z"/><path stroke="#192e3d" stroke-width="4" d="M372 88h18"/>'+boxes+water+'</svg>';
}
function heir5(y,c){
 const i=c.i,x=y.x,old=y.origin,sc=y.school[i],d=cent(y.finish[i]-y.startWealth[i]);
 const mayor=old.votes[0].check;
 let words;
 if(!i){
  words=(y.active?'妈把三张胜选剪报夹在一起。':'妈从市政厅带回来的纸箱里，有一份 2033 年的预算。')+
  (!mayor[2][1]?'那年市政府欠了钱，后来每次修路，她都先翻到利息那一栏。':!mayor[0][1]?'第一届没能连任。她把竞选海报翻过来，给我垫着画地图。':'第一届兑现承诺后，市政府还没欠债。她在那一行画了个圈。')+
  (x.fund<0?'今天预算里，透支利息一年就要 '+x.eco.interest+' 万。':x.eco.pop<95?'城里人少了，我小时候上学那条路，早高峰也很安静。':'今天市财政还有结余。她问我，旧码头那所学校还在吗？');
 }else if(i===1){
  words=(y.owner?'门框上还有我四岁那年的铅笔线。':'我家一直住在长租房，每过五年，爸就把新租约和旧的摆在一起。')+
   (old.track[10]==='hire'?'2040 年码头多开了一班，爸一直留着那张上工通知。':old.track[9]==='out'?'装卸外包那年，爸说以后靠手上的这份活，未必能干到退休。':old.track[9]==='local'?'当年工友凑钱开的修理铺，接到了码头的订单。':'码头当年留下了自己的技术班。')+
   (y.shift?(y.trainingEnd?'他在 '+y.trainingEnd+' 年读完夜校，'+(y.courses.some(a=>a.grant)?'市民基金替他付了 '+cent(y.courses.reduce((sum,c)=>sum+c.grant,0))+' 万学费。':'拿到了一张维修证。'):'')+y.shift+' 年，爸在检修组第一次排满了全年的班。':y.trainingEnd?'他拿到了证，却一直没在检修组排满全年。':y.denied?'夜校有过名额，可家里实在拿不出学费。':y.weakYears?'这二十年里，有 '+y.weakYears+' 年爸没排满全年。':'这二十年，爸年年都有一张完整的班表。');
 }else{
  words=(old.track[11]==='buyback'?'爸花了公司 360 万回购股份。':old.track[11]==='workers'?'工人代表第一次进董事会那天，爸把会议座牌带回了家。':'爸在 2041 年把股东名册锁进了抽屉。')+
   (y.end.firm===0?'现在港企股权的估值已经归零，留得下来的只有历年的现金分成。':x.share>50?'这份 '+x.share+'% 的股份若完整交给我，我一个人就能决定普通股东会的多数票。':'我们家还有 '+x.share+'% 的股份。要做成一件事，得先争取别家的票。')+
   (x.eco.publicShare?'我在名单里还看见一个名字，叫北汐市民基金。':'');
 }
 const tuition=sc.bursary?'我那张进修缴费单上，市民基金替我付了 '+sc.bursary+' 万。':sc.aid?'市里补贴了我 '+sc.aid+' 万学费。':[
   '我报进修班时，妈把学费和一张旧城地图一起塞进了我的书包。',
   '进修班交费那天，爸从存折里取了四万。',
   '报进修班那年，家里的股息够交学费。'][i];
 const route=(sc.enroll?tuition:'那年进修费和生活费没凑齐，我提前出去找活。')+'今年我'+c.route+'。'+
   (c.full&&c.first===2061?'这是我第一次排满全年的班。':!c.full&&c.first?'前几年也有过稳定的工作。':'');
 return '<section class="heir5"><div class="byline5"><h3>'+c.name+'</h3><span>'+['沈岚','林川','周砚'][i]+'的孩子 · 24 岁</span></div><p>'+words+'</p><p>'+route+'</p><div class="estate5"><span>家庭净资产 · 万</span><strong>'+y.startWealth[i]+' → '+y.finish[i]+'</strong><b class="'+(d<0?'neg':'pos')+'">'+plus(d)+'</b></div></section>';
}
function civic5(y){
 const {origin:s,x}=y,e=x.eco;
 const paid=cent(y.profitShare-y.pool),last=y.sales.at(-1);
 const compare=[['市财政余额',s.fund,x.fund],['市民基金股权',valuation4(s).public,y.end.public],['港企现金',s.bank,x.bank],['本港岗位（个）',s.jobs,x.jobs],['实运量（万吨）',s.eco.cargo,e.cargo],['人口指数',s.eco.pop,e.pop],['林家现金',s.cash,x.cash]];
 const shareBlock=s.law===2?'<p>2031 年，市政府用 240 万买入 12% 优先股。到 2041 年，已向居民发放 '+s.eco.totalPool+' 万。此后二十年，公股又收到 '+y.profitShare+' 万股息。</p>'+
  '<div class="book5">'+[['分给全市居民',paid],['存入教育专户',y.pool],['其中已发补助',y.grants],['其中林家领到',y.publicGrants],['专户余额',y.reserve]].map(([k,v])=>'<div><span>'+k+'</span><b>'+v+' 万</b></div>').join('')+'</div>'+
  '<p>'+(last?'市政府连续两年欠债超过 200 万时，市民基金卖出 1 个百分点的股份。'+y.sales.map(v=>v.year+' 年卖得 '+v.sale+' 万').join('，')+'。累计 '+y.liquidated+' 万进了市财政。':'市民基金没有卖股。')+'如今仍持有 '+e.publicShare+'%，估值 '+y.end.public+' 万。这笔估值不能直接付账。</p>':
  '<p>'+(s.law===1?'港企赚钱时，居民按自动化利润分红。市财政没有港企股份，培训和助学要从当年预算中出钱。':'企业按 10% 缴税，更多利润留给公司。居民没有直接分红，培训和助学依靠市财政。')+'</p>';
 return '<section class="civic5"><h3>那部法律，后来怎样了？</h3><div class="lawLine5">'+policyName(s)+' · 后二十年每户分红 '+y.per+' 万</div>'+shareBlock+
  (y.cityGrants?'<p>此外，市财政为林家的培训和孩子进修支付了 '+y.cityGrants+' 万。</p>':'')+'<div class="studyTable"><h3>两次年终盘点</h3><table><thead><tr><th>金额单位为万</th><th>2041</th><th>2061</th></tr></thead><tbody>'+compare.map(([k,a,b])=>'<tr><th>'+k+'</th><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</tbody></table></div></section>';
}
function knots5(y){
 const t=y.years,events=[];
 for(const a of y.courses)events.push([a.year,'林川读夜校', '自付 '+a.fee+' 万，市财政补 '+a.cityAid+' 万，公股补 '+a.grant+' 万。上课挤掉了工时，'+(a.exam?'年底拿到维修证。':'这次没通过考试。')]);
 if(y.shift)events.push([y.shift,'换了工牌','林川靠'+(y.origin.skill?'原来的维修证':'夜校拿到的证书')+'在检修岗排满全年。']);
 else if(y.denied)events.push([null,'错过的名额','有 '+y.denied+' 次拿到了入学名额，手头的钱却不够支付学费并留出生活费。']);
 for(const a of y.tenders)if(a.changed)events.push([a.year,a.win?'重新签下长约':'长约到期，转接短单','验收时年运力 '+a.cap+' 万吨，船东要 '+a.goal+' 万吨。岗位'+(a.win?'增加':'减少')+' 60 个。']);
 if(y.paidYear)events.push([y.paidYear,'房贷还清','林家还清最后一笔本金，次年不再扣房贷。']);
 const sc=y.school[1];
 events.push([2055,'林禾的报名表',sc.enroll?'三年进修共 4 万，家里交 '+sc.spent+' 万，市财政补 '+sc.aid+' 万，公股补 '+sc.bursary+' 万。':'家里没有凑齐进修费用和生活费，林禾提前找工作。']);
 const line=(t,cols)=>'<div class="scroller"><table><thead><tr>'+cols.map(([key,name])=>'<th>'+name+'</th>').join('')+'</tr></thead><tbody>'+t.map(row=>'<tr>'+cols.map(([key,name],i)=>i?'<td>'+row[key]+'</td>':'<th>'+row[key]+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
 return '<details class="knot5"><summary>翻阅这二十年的大事和账本</summary>'+events.sort((a,b)=>(a[0]||2062)-(b[0]||2062)).map(([y,k,d])=>'<p><b>'+(y||'历年')+'　'+k+'</b><br>'+d+'</p>').join('')+
 '<h3>林家的收支 · 万</h3><p>二十年里有 '+y.negativeYears+' 年末透支，透支利息共 '+y.loanInterest+' 万。'+(y.owner?'签约年供 '+y.origin.eco.fixedMortgage+' 万，目前还欠本金 '+y.debt+' 万。':'房租每五年按市价续签。')+'工钱已扣除基本生活费，净变化另计分红、学费和利息。</p>'+
 line(t,[['year','年度'],['pay','工钱'],['cost',y.owner?'年供':'年租'],['dividend','分红'],['net','净变化'],['cash','结余']])+
 '<h3>北汐的收支 · 万</h3>'+line(t,[['year','年度'],['fund','市财政'],['bank','港企'],['payout','公股股息'],['sale','卖股'],['reserve','助学余额']])+'</details>';
}
function fork5(h,y){
 const table=(title,rows,note)=>'<div class="studyTable"><h3>'+title+'</h3><table><thead><tr><th>2061 年</th><th>林家现金</th><th>市财政</th><th>公股估值</th></tr></thead><tbody>'+rows+'</tbody></table><p class="footnote">'+note+'</p></div>';
 function group(idx,labels){
  return labels.map((name,i)=>{
   const same=h.moves[idx]===i;
   let r=y;
   if(!same){
    const moves=h.moves.slice();moves[idx]=i;
    let branch;
    try{branch=simulate(moves,5,h.s.seed)}catch(e){if(e.message==='choice')return '<tr><th>'+name+'</th><td colspan="3">后续选择不再可用</td></tr>';throw e}
    r=afterTwenty(branch);
   }
   const sub=idx===17?(r.origin.renew?'长约':'短单'):(r.per+' 万分红');
   return '<tr class="'+(same?'here5':'')+'"><th>'+name+(same?' · 本局':'')+'<small>'+sub+'</small></th><td>'+r.x.cash+'</td><td>'+r.x.fund+'</td><td>'+r.end.public+'</td></tr>';
  }).join('');
 }
 return '<details class="knot5"><summary>如果只改当年的一个决定</summary><p>换掉一项选择，其余决定和你的投票保持不变。行情、考试、求职用同一组随机数，其他市民会重新投票。金额单位为万。</p>'+
 table('只换 2040 年的赶工方案',group(17,['租浮吊','加夜班','不赶工']),'“长约”和“短单”指 2040 年那次验收。以后每五年再审一次。')+
 table('只换 2031 年的收益分配法',group(1,['低税','分红','公股']),'分红指 2042 至 2061 年每户累计所得。公股估值和市财政现金分列，卖掉的股份不再产生公共股息。')+'</details>';
}
function letterBody5(h){
 const y=afterTwenty(h),s=h.s;
 return '<div class="postcard5">'+dock5(y)+'<div class="caption5">第七码头　·　2061 年 12 月</div></div>'+
 '<h2 tabindex="-1">那一年，我们都四岁</h2><p class="intro5">《北汐晚报》征集了一批家书。三位同龄人各寄来一页，邮戳上是同一天。</p>'+
 y.children.map(c=>heir5(y,c)).join('')+civic5(y)+knots5(y)+fork5(h,y)+
 '<details class="knot5"><summary>这封信怎样推演出来？</summary><p>这是本局的一种未来。每年重算货运、利润、分红、招聘和迁居。沿用原法案，船东每五年把验收线提高 2 万吨。没有新一轮竞选和主动立法。复盘同一局，信里的人生也相同。</p>'+
 '<p>在原来的用工安排下，林川可能报名夜校、考试、拿证，再等检修岗位。名额与财政、技校、工会和公股助学金有关。上课损失工时，考试可能失利，有证也可能等不到工作。房贷每年偿还 1 万本金，最后一年按剩余本金结清。</p>'+
 '<p>公股每年把四分之一股息存入教育专户，余款分给居民。专户也资助其他家庭。市财政连续两个年末透支超过 200 万，下一年按估值八折转让 1 个百分点，最多卖 4 次，卖出所得全部入库。</p>'+
 '<p>三位同龄人是故事人物。2055 年家里要能交进修费并留 1 万生活费，学费全免可直接入学。学历、家庭关系和城市用工影响就业机会。沈家积蓄随任职、退休和财政变化，林家计现金和住房净值，周家计股权和历年分成。均已扣除家庭支付的进修费，未把孩子的工资加进父母账本。</p></details>'+
 '<p class="footnote">同一局只寄来一封信。三届成绩和 2041 年的存档都已保留。</p><button class="plain stretch" data-fold>把信收好</button>';
}
document.addEventListener('click',event=>{
 const mail=event.target.closest('[data-letter]'),fold=event.target.closest('[data-fold]'),recast=event.target.closest('[data-recast]');
 if(recast){
  replayView(recast.dataset.recast.replace(/^BX4-/,'BX5-'));
  const box=modal.querySelector('.pad');
  box.insertAdjacentHTML('afterbegin','<div class="legacy">第五版试算 · 原局未改动。<button class="link" data-sample="'+recast.dataset.recast+'">查看第四版原局</button></div>');
  return;
 }
 if(!mail&&!fold||event.target.closest('.futureMail'))return;
 const b=mail||fold.closest('.postbox').querySelector('[data-letter]'),paper=b.nextElementSibling;
 const open=paper.hidden;
 if(open&&!paper.innerHTML)paper.innerHTML=letterBody5(replayCode(b.dataset.letter));
 paper.hidden=!open;b.setAttribute('aria-expanded',String(open));
 b.querySelector('.openLabel').textContent=open?'把信收好':'拆开这封信';
 if(open){paper.querySelector('h2').focus({preventScroll:true});paper.scrollIntoView({block:'start'});}
 else if(fold){b.focus({preventScroll:true});b.scrollIntoView({block:'center'})}
});
