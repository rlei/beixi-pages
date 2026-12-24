'use strict';
const names6=['沈家','林家','周家'];
function table6(columns,rows,wide=false){
 return '<div class="'+(wide?'scroller':'studyTable')+'"><table><thead><tr>'+columns.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([a,...t])=>'<tr><th scope="row">'+a+'</th>'+t.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function try6(code){
 const h=replayCode(code),own=h.s.house==='自住房';
 return '<div class="legacy">第六版试算会保留原来的十二年。林家允许跨港求职'+(own?'和延长房贷还款期':'')+'，周家不担保。<button class="link" data-sample="'+code.replace(/^BX5-/,'BX6-')+(own?'-30':'-10')+'">看同一局的新尾声</button></div>';
}
function samples6(){
 return '<details><summary>第六版 · 三封特别来信（含剧透）</summary><p>从模拟中挑出的三局。打开任一局，读到信末可查看特别结局。不会覆盖当前进度。</p>'+[
  ['BX6-IQ-I-AACCG-ABACG-CCCCX-12','合作社账本里的一张股票','林家做了一笔生意'],
  ['BX6-1Y-I-BBABX-CBCBG-BBACX-32','周家签下的担保书','公司欠的债追到了家里'],
  ['BX6-1-D-BCCCG-BBCAG-CAACX-32','最后一班渡船','三家都赶上了']
 ].map(([code,title,note])=>'<button class="historyLine" data-sample="'+code+'"><b>'+title+'</b><span>'+note+'</span></button>').join('')+'</details>';
}
function jump6(){
 return '<button class="link letterJump6" data-jump6>2061 年来信已送达 · 去页末拆信</button>';
}
function envelope6(code){
 return mailCover5(code).replace('class="postbox"','class="postbox futureMail"').replace('data-letter=','data-mail6=').replace('拆开这封信','拆开这封信 · 读完可推演一万次');
}
function linLetter7(y){
 const t=y.total,net=y.finish[1],cash=y.x.cash,initial=y.startWealth[1];
 const roots=initial<0;
 if(!roots&&net>=0)return '';
 const work=(y.trainingEnd?'爸在 '+y.trainingEnd+' 年读完了夜校。':'')+(t.extWork?'后来他坐船去对岸修机器，在那边干满了 '+t.extWork+' 个年头。':'');
 const assets=cent(net-cash);
 if(net<0){
  const never=roots&&y.years.every(a=>a.linWorth<0);
  const title=y.paidYear===2061?'今年爸终于还完了房贷。那张结清单，他翻来覆去看了好几遍。':
   roots?'我四岁那年，家里的东西全卖了也不够还债。':'爸把今年的账摊在我面前，让我也算了一遍。';
  const position=cash<0&&y.owner&&assets>=0&&!t.liEquity&&!t.unlisted?
   (y.debt?'房子扣掉剩下的房贷，净值 ':'房子值 ')+assets+' 万，账户却透支了 '+-cash+' 万。':'';
  return title+position+(never?'这二十年，每到年底，家里欠的钱都比家当多。今年还差 ':roots?'算到今年年底，我们还差 ':'把家底都算进去，还差 ')+-net+' 万。'+work;
 }
 const turned=y.years.findLastIndex(a=>a.linWorth<0);
 const year=y.years[turned+1].year;
 return '我四岁那年，家里的东西全卖了也不够还债。'+work+'爸在账本上圈出了 '+year+' 年。从那年起，家里每到年底算总账，终于不再是负数。'+(cash<0?'可手头还透支着 '+-cash+' 万。':'');
}
function voice6(y,c){
 const i=c.i,x=y.x,s=y.origin,t=y.total,sc=y.school[i],d=cent(y.finish[i]-y.startWealth[i]);
 let text='';
 if(i===0){
  text=(y.active?'妈把三张胜选的剪报夹在一起。':'妈从市政厅带回来的纸箱里，有一份 2033 年的预算。')+
   ['当年她说，少收一点税，港口就能多添几台吊机。','我一直以为，所有城市的孩子都能收到港口发的那笔分红。','我四岁那年，市民基金的名字已经印在港口的股东名册上。'][s.law]+
   (x.jobs<s.jobs?'现在码头的招工栏只占一面墙的一角。妈问我，少掉的 '+(s.jobs-x.jobs)+' 个岗位，那些人都去哪儿了？':
    x.fund<0?'码头还在招人，妈却总把预算翻到付息那一页。':'她摊开两张旧地图，让我找找看，哪条街上的铺子又开了门。');
 }else if(i===1){
  text=(s.edition===7&&linLetter7(y))||(y.owner?'门框上还有我四岁那年的铅笔线。':'我家一直租房，每过五年，爸就把新租约和旧的摆在一起。')+
   (s.promises?.includes('patent')?'那年港企投钱试用爸和工友做的样机。爸一直把试验记录夹在旧书里。':s.track[9]==='out'?'装卸外包那年，爸开始留意海峡对岸的招工单。':s.track[9]==='local'?'爸和工友凑钱开的修理铺，接到了码头的订单。':'当年码头把技术班留了下来。')+
   (t.refi?'有一年连存折上的数都成了负的。爸把欠款并进房贷，月月能松一口气，得还到我长大。':'')+
   (y.trainingEnd?'他在 '+y.trainingEnd+' 年考过了夜校的结业考试。':y.denied?'夜校来过通知，可家里实在拿不出学费。':'')+
   (t.extWork?'我一听见头班船的汽笛，就知道爸又要去对岸修机器了。他在那边干满了 '+t.extWork+' 个年头。':y.shift?'爸等到 '+y.shift+' 年，才在新岗位上拿到第一张全年班表。':y.weakYears?'这二十年有 '+y.weakYears+' 年，爸没能排满全年。':'这二十年，爸年年都有一张完整的班表。')+
   (t.joined?'后来港企收购了那间小铺。爸把第一次股东会的席签，和那张旧工牌摆在了一起。':'');
 }else{
  text=(s.track[11]==='buyback'?(s.edition===7?'爸动用了公司的钱回购股份。':'爸动用公司 360 万回购股份。'):s.track[11]==='workers'?'工人代表第一次进董事会那天，爸把会议座牌带回了家。':'爸在 2041 年把股东名册锁进了抽屉。')+
   (!t.offered?'那份关于个人担保的约定压了二十年，银行一次也没来问。':t.guaranteed?
    t.guaranteed+' 年，爸拿家里的钱作保。'+(t.bidWon?'投标那天，他把中标通知贴在了冰箱上。':'认证费付了，订单却被对岸拿走了。')+(t.guaranteeCall?'后来银行找我们追了 '+t.guaranteeCall+' 万。':'截至今年，银行没向家里追偿。'):
    '银行来过一次。爸没有在担保书上签字。')+
   (t.defaults?t.defaults+' 年公司重整，股东名册上再也没有我们家的名字。':x.share>50?'现在我家还握着 '+cent(x.share)+'% 的股份。爸说，将来股东会上的决定，得由我来做。':'我家还持有 '+cent(x.share)+'% 的股份。爸教我做的第一件事，是去听其他股东怎么说。');
 }
 const route=(i===1&&s.edition===7&&sc.enroll&&sc.spent===0&&sc.resources<0?'我报名那天，家里还在透支。幸好助学金把学费全付了。':sc.enroll?(sc.aid+sc.bursary?'进修那年，市里和教育专户一共替我付了 '+cent(sc.aid+sc.bursary)+' 万。':'进修班交费那天，家里拿出了四万。'):'那年学费和生活费没凑齐，我提前出门找活。')+'今年我'+c.route+'。'+(c.first===2061?'这是我第一次有了全年的工作。':!c.full&&c.first?'前几年我也拿过全年合同。':'');
 return '<section class="heir5"><div class="byline5"><h3>'+c.name+'</h3><span>'+['沈岚','林川','周砚'][i]+'的孩子 · 24 岁</span></div><p>'+text+'</p><p>'+route+'</p><div class="estate5'+(i===1&&s.edition===7&&y.finish[1]<0?' deficit7':'')+'"><span>家庭净资产 · 万</span><strong>'+y.startWealth[i]+' → '+y.finish[i]+'</strong><b class="'+(i===1&&s.edition===7&&y.finish[1]<0?'neg':d<0?'neg':'pos')+'">'+(i===1&&s.edition===7&&y.finish[1]<0?'资不抵债':plus(d))+'</b></div></section>';
}
function turning6(y){
 const t=y.total,s=y.origin,x=y.x,notes=[];
 function add(at,note){if(at)notes.push([at,note])}
 for(let r of y.tenders)if(r.changed)add(r.year,'船东复验，'+r.cap+' 万吨运力'+(r.win?'拿回长约。':'未过 '+r.goal+' 万吨线，改接短单。'));
 for(let r of y.courses)add(r.year,'林川读夜校，自费 '+r.fee+' 万，'+(r.exam?'通过考试，接着等岗位。':'没能通过考试。'));
 add(t.refi,'林家把 '+t.rollover+' 万透支并入房贷，手续费 '+t.refiFee+' 万，年供从 '+s.eco.fixedMortgage+' 降到 '+t.payment+' 万。');
 add(y.paidYear,'林家还清房贷。'+(s.edition===7&&y.years.find(a=>a.year===y.paidYear)?.linWorth<0?'算上其他欠款，林家仍资不抵债。':''));
 if(s.edition===7){
  let under=y.startWealth[1]<0;
  if(under)add(2041,'林家资不抵债，净资产为 '+y.startWealth[1]+' 万。');
  for(const a of y.years){
   if((a.linWorth<0)!==under)add(a.year,(under?'林家净资产回升至 ':'林家净资产跌至 ')+a.linWorth+' 万。');
   under=a.linWorth<0;
  }
 }
 add(t.moved,'林川签了第一份邻港检修合同。二十年里在外港排满 '+t.extWork+' 年，累计通勤花了 '+t.extFee+' 万。');
 add(t.launched,'林川拿出 2 万，和工友试做自动化改装设备。');
 add(t.joined,'港企用股票收购合作社，林家换到 '+t.swap+'% 股份，原有普通股东的份额随之减少。');
 add(t.offered,'港企现金转负，银行询问担保。'+(t.guaranteed?'周家签了 '+policy6(s).offer+' 万上限。'+(t.bidWon?'拿到追加订单。':'没有中标。'):'周家没有签字。'));
 add(t.defaults,'连续两年公司现金为负，抵押物和可用授信填不上缺口。重整后原股权清零。'+(t.guaranteeCall?'周家被追偿 '+t.guaranteeCall+' 万，仍缺 '+t.shortfall+' 万。':'家庭没有被追偿。'));
 for(let a of y.sales)add(a.year,'市财政吃紧，市民基金卖出 1 个百分点公股，回笼 '+a.sale+' 万。');
 add(2055,'林家'+(y.school[1].resources<0?'透支 '+-y.school[1].resources:'手头有 '+y.school[1].resources)+' 万。'+(y.school[1].enroll?'林禾入学，家庭支付 '+y.school[1].spent+' 万。':'进修班缴费后留不下生活费，林禾没能入学。'));
 return '<ol class="timeline6">'+notes.sort((a,b)=>a[0]-b[0]).map(([yr,n])=>'<li><b>'+yr+'</b><span>'+n+'</span></li>').join('')+'</ol>';
}
function record6(y){
 const t=y.total,s=y.origin,x=y.x;
 const diagram=(...p)=>s.edition===7?art7(17)+'<p>'+p[2]+'</p>':vignette6(...p);
 return '<h3>二十年后的第七码头</h3>'+diagram('port','北汐对岸，也在换无人吊机','自动化新增和替代的岗位相抵，北汐少了 '+t.removed+' 个岗位。'+(t.divert>=0?'邻港抢走约 ':'北汐多争取到约 ')+Math.abs(t.divert)+' 万吨潜在订单。实际货运还受运力和需求影响。',false)+
 table6(['市况','2041','2061'],[['实运量 · 万吨',s.eco.cargo,x.eco.cargo],['本港岗位',s.jobs,x.jobs],['人口指数',s.eco.pop,x.eco.pop],['消费指数',s.eco.spend,x.eco.spend],['小户型 · 万',s.eco.home,x.eco.home],['市财政余额 · 万',s.fund,x.fund],['港企现金 · 万',s.bank,x.bank],['周家持股',s.share+'%',cent(x.share)+'%']])+
 '<p>'+policyName(s)+'实行至今。二十年里，每户累计收到 '+y.per+' 万市民分红。'+(s.law===2?(x.eco.publicShare===12?'公股仍占 12%':'公股从 12% 变为 '+x.eco.publicShare+'%')+'，市值 '+y.end.public+' 万。教育专户累计拨出 '+y.grants+' 万，其中林家获得 '+y.publicGrants+' 万。':'')+'</p>'+
 '<details class="knot5"><summary>哪些年份改变了三家人的生活？</summary>'+turning6(y)+'</details>'+
 '<details class="knot5"><summary>家里赚了多少，又花了多少？</summary><p class="footnote">二十年现金收支，单位为万。支出栏为扣款金额，房产和股票的涨跌不进现金账。</p>'+
 table6(['现金账',...names6],[['期初',...t.history[0].opening],...Object.entries({earned:'劳动等收入',basic:'基本生活',housing:'住房支出',interest:'透支利息',dividend:'市民分红',returns:'存款收益',fees:'学费',emergency:'突发开销',extra:'其他消费',business:'其他净流入'}).map(([k,l])=>[l,...t.book.map(b=>b[k])]),['期末',t.shenCash,t.linCash,t.zhouCash]])+
 '<p class="footnote">其他净流入包括企业分成、创业出资、担保追偿、延长房贷还款期省下的钱和手续费。跨港工资已扣通勤。林家有 '+y.negativeYears+' 个年末透支。'+(y.owner?'2061 年尚欠房贷 '+y.debt+' 万。':'')+'</p></details>'+
 '<details class="knot5"><summary>逐年查账 · 2042 至 2061 年</summary><p class="footnote">横向滑动查看更多。金额单位为万，货运单位为万吨。工资已扣基本生活费。AI 两列是两港新增自动化进度。</p>'+
 table6(['年末','林家现金',...(s.edition===7?['林家净资产']:[]),'工作','工资','住房支出','剩余房贷','沈家现金','周家现金','港企现金','市财政','实运','岗位','本港 AI','邻港 AI'],y.years.map(a=>[a.year,a.cash,...(s.edition===7?[a.linWorth]:[]),a.station,a.pay,a.cost,a.debt,a.shenCash,a.zhouCash,a.bank,a.fund,a.cargo,a.jobs,Math.round(a.ai*100)+'%',Math.round(a.aiOther*100)+'%']),true)+'</details>';
}
function forks6(h,y){
 const groups=[[12,'2037 · 林家的安排',['留本港','跨港','延长还款期','两者都选'].slice(0,y.owner?4:2)],[20,'2041 · 周家的担保',['不担保','30 万','120 万','留 8 万']],[17,'2039 · 把改造交给谁',['外包','自建','合作社']],[18,'2040 · 赶工方案',['浮吊','夜班','不赶工']],[1,'2031 · 收益分配法',['投资优先','市民分红','公共持股']]];
 if(h.s.edition===7)groups.splice(2);
 return '<details class="knot5"><summary>如果只改一个决定</summary><p>沿用这封信的行情和运气。你的其他选择和选票保持原样，市民重新投票。金额单位为万。点「试算」可打开另一局，原存档保留。</p>'+
 groups.map(([i,title,names])=>'<h3>'+title+'</h3>'+table6(i===20?['担保','港企现金','周家现金','重整年']:['方案','林家现金','周家净值','市财政'],names.map((label,j)=>{
  let z=y,m=h.moves.slice();
  if(j!==m[i]){
   m[i]=j;
   let alt;try{alt=simulate(m,h.s.edition,h.s.seed)}catch(e){if(e.message==='choice')return [label,'后续选择','无法','照旧'];throw e}
   z=future6(alt);
  }
  const name=label+(j===h.moves[i]?'<small>本局</small>':([12,20].includes(i)?'<small><button class="link" data-sample="'+encodePlay(m,h.s.edition,h.s.seed)+'">试算</button></small>':''));
  return i===20?[name,z.x.bank,z.total.zhouCash,z.total.defaults||'无']:[name,z.x.cash,z.finish[2],z.x.fund];
 }))).join('')+'</details>';
}
function badge6(y){
 const t=y.total,f=flags6(y);
 function print(kind,title,sub,copy){
  return '<section class="badge6 '+kind+'">'+(y.origin.edition===7?art7({keys:9,bond:16,seal:4}[kind]):woodcut6(kind))+'<small>北汐市志　◆　'+sub+'</small><h2>'+title+'</h2><p>'+copy+'</p><div>第七码头　·　2061</div></section>';
 }
 return (f.major?print('keys','股东名册上的林川','恭喜解锁 · 阶层跃迁','2036 年投给修理铺的钱，在 '+t.joined+' 年换成了港企股份。今天林家持有 '+t.liShare+'%，价值 '+t.liEquity+' 万。那张工牌旁，多了一张股东证。'):'')+
 (f.broken?print('bond','担保书上的名字','特别结局 · 个人破产','公司在 '+t.defaults+' 年重整。抵押品不足，周家被追偿 '+t.guaranteeCall+' 万，家里还差 '+t.shortfall+' 万。印章落在公司名下，签名却是自己的。'):'')+
 (f.lasting?print('seal','同一班渡船','恭喜解锁 · 长久共赢','三届目标全部兑现。二十年后，市政府没有欠债，码头保住了 '+y.x.jobs+' 个岗位。林家有工作和应急金，三家的净资产都没有跌破开局。'):'');
}
function letter6(h,y){
 return '<div class="postcard5">'+dock5(y)+'<div class="caption5">第七码头　·　2061 年 12 月</div></div>'+
 '<h2 tabindex="-1">那一年，我们都四岁</h2><p class="intro5">《北汐晚报》收到三封来信，都寄给二十年前的你。信封上的邮戳是同一天。</p>'+
 y.children.map(c=>voice6(y,c)).join('')+record6(y)+forks6(h,y)+
 '<details class="knot5"><summary>这封信怎样写成？</summary><p>2041 年的资产、政策、合同和两份家庭安排是起点。之后每年重算货运、利润、分红、就业和迁居。船东每五年把验收线提高 2 万吨。邻港的自动化起步领先、推进更快。没有新一轮竞选和立法。</p><p>夜校要有名额、交得起学费，还得通过考试和招聘。公股收益的四分之一进入教育专户。连续两年市政府欠债超过 200 万会触发公股折价出售。</p><p>2055 年，交完 4 万学费还需留 1 万生活费，学费全免可直接入学。学历、亲友关系和城市用工影响就业。三家的净资产包括现金和持有的房屋净值或股权，孩子的工资不计进父母的账。</p></details>'+
 '<p class="sign6">沈遥、林禾、周宁<br>写于北汐，2061 年冬</p><div class="gate6" tabindex="-1"></div><button class="plain stretch" data-fold6>把信收好</button>';
}
