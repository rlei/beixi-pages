'use strict';
const policyName=s=>s.law<0?'原税制':laws[s.law].name;
const valueDiff=(a,b)=>cent(b-a);
const fmt4=x=>Number(x.toFixed(2));
function miniPlot(values,label){
 const min=Math.min(...values),range=Math.max(.01,Math.max(...values)-min);
 const y=v=>fmt4(23-19*(v-min)/range);
 const pts=values.map((v,i)=>[i*8,y(v)].join(',')).join(' ');
 return '<svg viewBox="-3 0 102 28" class="miniPlot" role="img" aria-label="'+label+'从 '+values[0]+' 到 '+values.at(-1)+'"><path d="M0 '+y(values[0])+'h96" stroke="#afb9b5" stroke-dasharray="3 2" fill="none"/><polyline points="'+pts+'" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="'+((values.length-1)*8)+'" cy="'+y(values.at(-1))+'" r="2.5" fill="currentColor"/></svg>';
}
function civicPanel(x,history){
 const series=[cityStart(),...history.filter(l=>!l.v).map(l=>l.s.eco)];
 const e=x.eco;
 const charts=[['人口指数','pop',''],['消费指数','spend',''],['小户型','home','万'],['实际货运','cargo','万吨']].map(([label,key,u])=>{
  const data=series.map(a=>a[key]);
  return '<div class="cityStat"><span>'+label+'</span><b>'+fmt4(e[key])+'<small>'+u+'</small></b><div class="'+(data.at(-1)<data[0]?'neg':'pos')+'">'+miniPlot(data,label)+'</div></div>';
 }).join('');
 const pending=x.law>=0&&x.track.length===1;
 return '<section class="cityPanel"><div class="row"><strong>北汐市况</strong><button class="link" data-economy>逐年收支</button></div><div class="cityGrid">'+charts+'</div><p>'+(pending?'待执行 · '+policyName(x):policyName(x)+' · 企业税 '+e.rate+'%'+(e.publicShare?' · 公股 12%':''))+'</p>'+(x.track.length?'<p>上次结算　户均分红 '+e.per+' 万</p>':'')+'<button data-study="'+x.edition+'" class="link samplelink">'+(x.edition===6?'看前十二年模拟样本':'看 12 万局推演')+'</button></section>';
}
function localNews4(l){
 const e=l.s.eco,prev=log[log.indexOf(l)-1]?.s||launch4(0),last=prev.eco;
 const moved=cent(e.pop-last.pop),change=cent(e.spend-last.spend),load=e.cargo-last.cargo;
 let lead=load>0&&moved<0?'货运比去年多 '+load+' 万吨，但仍有居民迁出。':moved<0&&change<0?'居民外迁，消费也在下降。':change>0&&e.local>last.local?'消费回升，本地订单比去年多 '+(e.local-last.local)+' 万吨。':e.cargo===e.inspection&&e.world+e.local+e.region>e.cargo?'码头已满负荷，部分订单要转去别处。':e.profit<0?'港企亏损，今年不缴所得税，也没有市民分红。':'';
 const service=e.service-last.service;
 const market=service?'本地配套服务净'+(service>0?'增':'减')+Math.abs(service)+' 岗。':'本地配套岗位没有变化。';
 const details='人口指数 '+plus(moved)+'，消费指数 '+plus(change)+'，地价指数 '+plus(cent(e.land-last.land))+'。'+(e.capex?'港企拿出 '+e.capex+' 万再投资。':'')+(e.commissioned?'累计投入让明年的运力增加 '+e.commissioned+' 万吨。':'')+(e.interest?'市政府借款利息 '+e.interest+' 万。':'');
 return '<details class="transmission"><summary>'+(lead||market)+'</summary><p>'+(lead?market:'')+details+'</p></details>';
}
function budgetLine4(l){
 const e=l.s.eco;
 return '<div class="annual"><b>全市结算</b>　实运 '+e.cargo+' 万吨 · 港务费 '+e.dues+' 万 · 企业税 '+e.tax+' 万'+(l.s.law>0?' · 户均分红 '+e.per+' 万':'')+'</div>'+localNews4(l);
}
function ledgerCity4(x,history){
 const years=history.filter(l=>!l.v),e=x.eco;
 const header=x.law<0?'现行企业税率 20%，议会将在 2031 年决定此后的收益分配方式。':lawText(x);
 const table=(columns,includeStart=false)=>'<div class="scroller"><table><thead><tr><th>年度</th>'+columns.map(([label])=>'<th>'+label+'</th>').join('')+'</tr></thead><tbody>'+(includeStart?[{year:'开局',s:launch4(0)},...years]:years).map(l=>'<tr><th>'+l.year+'</th>'+columns.map(([,key])=>'<td>'+l.s.eco[key]+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const yr=years.length?years.at(-1).year:2030;
 return '<h2>'+policyName(x)+' · '+yr+' 年</h2><p>'+header+'</p>'+
 (years.length?'<div class="fiscalStrip"><div>累计企业税<b>'+e.totalTax+' 万</b></div><div>全市累计分红<b>'+e.totalPool+' 万</b></div><div>每户累计<b>'+e.totalPaid+' 万</b></div></div>':'')+
 '<h3>城市与住房</h3><p class="footnote">人口、消费和地价以开局为 100。小户型按当年市价估算，金额以万计。</p>'+table([['人口','pop'],['消费','spend'],['地价','land'],['小户型','home']],true)+
 '<h3>有多少货真正进港？</h3><p class="footnote">国际转运、区域货源、本地消费合成需求，实运不能超过当年可用运力。单位为万吨。再投资增加的运力从次年可用。</p>'+table([['转运','world'],['区域','region'],['本地','local'],['实运','cargo']],true)+
 (years.length?'<h3>利润去了哪里？</h3><p class="footnote">企业税和港务费都交给市政府。分红池直接分给居民，人口减少时留城家庭分得更多。金额以万计。</p>'+table([['经营利润','profit'],['企业税','tax'],['港务费','dues'],['分红池','pool'],['每户','per']])+
 '<details><summary>看港企和市财政的资金去向</summary><p>经营利润扣除企业税、市民分红、普通股息和再投资，剩下的现金才归港企。签约费、融资及年度方案单独计入城市档案。</p>'+table([['普通股息','privatePay'],['再投资','capex'],['经营净流入','op'],['市财政日常收支','budget']])+'<p>市财政日常收支包含港务费、企业税、与消费和地价相关的收入，扣除日常开支、就业救济及透支利息。专项预算及选举承诺另列。</p></details>':'')+
 '<details><summary>人口为什么会流失？</summary><p>岗位不足会压低收入和消费。失业、住房负担及市政府欠债会促使居民迁出。消费和人口下降会压低地价与本地订单，商铺收缩又影响下一年的招聘。外部市场和船东合约仍可能带来更多转运业务。</p><p>每年将分红池除以人口指数，作为代表家庭的分红。全城按开局 100 份折算，采用简化的游戏单位。税基只含正经营利润，自动化利润按设备和外包方案估算。市场、招聘和投资参数均为游戏假设。</p></details>';
}
function ledgerHome4(h){
 const s=h.s,e=s.eco,first=h.log[9].s.cash,rows=h.log.filter(l=>l.d.flow);
 const sum=k=>cent(rows.reduce((n,l)=>n+l.d.flow[k],0));
 const buyer=s.house==='自住房';
 return '<div class="sheet"><h3>换位之后，林家这四年怎么过？</h3><p class="jobNote">'+s.station+'　'+s.flow.why+'</p><div class="cashTrack"><div>2037 年末<b>'+first+' 万</b></div><div>四年变化<b>'+plus(valueDiff(first,s.cash))+' 万</b></div><div>2041 年末<b>'+s.cash+' 万</b></div></div><p>扣掉基本生活费，工资扣除生活费后 '+sum('pay')+' 万。'+(buyer?'房贷':'房租')+'合计 '+sum('cost')+' 万，市民分红 '+sum('dividend')+' 万，其他奖励及选后补贴 '+(sum('award')+(h.log[14].d.cash||0))+' 万。周转款和透支利息共还 '+cent(sum('repay')+sum('interest'))+' 万。</p><p>'+(buyer?'购入时市价 '+e.market+' 万，现在估值 '+e.home+' 万。首付 '+e.principal+' 万，另还本金 4 万，算上价格变动，住房净权益 '+cent(e.principal+4+e.home-e.market)+' 万。':'签约当天首付要 '+e.principal+' 万。长租锁住了租金，房价涨跌没有直接改变林家的净资产。')+'</p><details><summary>查看四年的工作和开支</summary>'+rows.map(r=>'<p><b>'+r.year+' · '+money(r.s.cash)+'</b><br>'+r.bill+'</p>').join('')+'</details>'+alternate(h)+'</div>';
}
function outlook4(h){
 const s=h.s,e=s.eco,p=prosperity(h),rich=p.richer,win=jointWin(s,p),stable=isStable4(s);
 const delta=(a,b,u)=>'<b class="'+(b<a?'neg':b>a?'pos':'')+'">'+(a===b?'持平':plus(valueDiff(a,b))+u)+'</b>';
 const data=[['实运量',88,e.cargo],['年运力',100,s.cap],['岗位',1000,s.jobs],['市财政',1000,s.fund],['人口',100,e.pop],['消费',100,e.spend],['地价',100,e.land],['小户型',54,e.home]];
 const cards=p.rows.map((r,i)=>'<div class="family"><div class="face">'+portrait(i)+'</div><div><div class="row"><strong>'+r.name+'一家</strong>'+delta(r.before,r.after,'万')+'</div><div class="wealth">'+r.before+' 万　→　'+r.after+' 万</div><div>'+r.was+' → '+r.now+'</div>'+(i===1?'<div>现金 '+s.cash+' 万 · 住房权益 '+p.equity+' 万</div>':i===2?'<div>历年私人股息 '+e.zhouDiv+' 万</div>':'')+'<p><b>下一代</b>　'+r.child+'</p></div></div>').join('');
 const diff=cent(rich[0].after-rich[2].after);
 const quote=win?'三方共赢 · 三届目标全部兑现':s.votes.every(targetHit)?'三届都达标了，但还有人没能站稳脚跟':stable?'林家有稳定的工作，也有应急金':'林家的生活仍经不起一次冲击';
 const caption=win?'所有家庭都保住了开局的净资产，城市货运增长、岗位未减，市政府没有负债。':'三届的目标在各自任期末结算。十二年后的处境还取决于后来的选择。';
 return '<div class="settle"><div class="subline"><span>十二年后 · '+policyName(s)+'</span><span>2030 → 2041</span></div><h2>'+quote+'</h2><p>'+caption+'</p><div class="fiscalStrip"><div>累计企业税<b>'+e.totalTax+' 万</b></div><div>每户分红<b>'+e.totalPaid+' 万</b></div><div>公股估值<b>'+valuation4(s).public+' 万</b></div></div><h3>谁积累了更多家底？</h3><p>净资产最高的是'+rich[0].name+'一家，最低的是'+rich[2].name+'一家。两家相差 '+diff+' 万，开局相差 1215 万。</p>'+cards+
 '<div class="cityResult"><div class="subline"><span>北汐市 · 城市账本</span><span>十二年变化</span></div><h2>'+p.verdict+'</h2>'+(e.pop<95&&e.cargo>88?'<p>船越来越多，人却越来越少。港口实运量增加了 '+(e.cargo-88)+' 万吨，常住人口减少了 '+cent(100-e.pop)+'%。</p>':'')+'<table><thead><tr><th>指标</th><th>开局</th><th>终局</th><th>变化</th></tr></thead><tbody>'+data.map(([label,a,b])=>'<tr><th>'+label+'</th><td>'+a+'</td><td>'+b+'</td><td>'+delta(a,b,'')+'</td></tr>').join('')+'</tbody></table><small>货运和运力以万吨计，市财政和房价以万计。人口、消费、地价以开局为 100。</small><p>2040 年验收运力 '+h.log[12].s.eco.inspection+' 万吨，'+(s.renew?'船东签了长约。':'船东只留了短单。')+'最后一年，国际转运需求 '+e.world+' 万吨，区域订单 '+e.region+' 万吨，本地订单 '+e.local+' 万吨。</p></div>'+
 (s.edition>=5&&s.law===2?'<div class="publicNote"><b>市财政和市民基金是两本账</b><p>当初用 240 万买下的 12% 公股，如今估值 '+valuation4(s).public+' 万。市财政'+money(s.fund)+'，连同股权合计 '+(s.fund+valuation4(s).public)+' 万。股权要卖出才能拿来还债。</p><p>明年起，每 4 万公股股息，3 万分给居民，1 万存入培训和助学专户。</p></div>':'')+
 '<details><summary>三方共赢和净资产怎么计算？</summary><p>'+testDefinition4()+'</p><p>市长家庭以 35 万起步。每届在任净存约 6–10 万，离任后约 1–5 万。首次卸任扣 3 万，财政困难年份和离任后的低迷消费会侵蚀积蓄。</p><p>工人家庭按现金加住房净权益计，扣除未清周转款。企业主家庭按普通股息加持股市值计。企业估值根据净现金、实运量、设备利用和盈利估算。市民基金按相同估值计算，市财政余额不含公股市值。下一代比较可用资源，不能据此预测孩子的收入。</p></details>'+(s.edition===6?occurrence6(h,p):s.edition>=5?occurrence5(h,p):'<div class="occurrence">同名家庭结局约占 '+prob4(outcomes4.v4Story[story3(h).title],120000)+'，同类城市结局约占 '+prob4(outcomes4.v4City[p.verdict],120000)+'。<button class="link" data-study>比较两版推演</button></div>')+'</div>';
}
