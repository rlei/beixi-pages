'use strict';
function copy6(s,n,p){
 const [a,b,c]=p.choices;
 if(n===0)p.body+='邻港的无人吊机已经能整夜装船。北汐也要换设备，夜班工人怎么办？';
 if(n===4)p.body+='林家的净家底在全市后 10%。有活干时收入还过得去，停工几个月就难了。';
 if(n===5&&s.auto===0){
  p.body='无人吊机接管了夜班。工人想把检修班争取回来，代表要放弃一部分工钱，换取将来外包时的补偿。';
  a.desc=a.desc.replace('保留夜班','恢复夜间检修班');
  b.desc=b.desc.replace('夜班将撤掉','不再争取夜班');
  c.desc=c.desc.replace('撤班还会损失运力','交接时会损失运力');
 }
 if(n===3)p.body='船东要看验收当天能装卸多少货。要是主航线走了，码头和附近的店铺都会少一批生意。';
 if(n===10)p.body='今晚验收。签下长约就能招人、增加税收。只接到短单，公司就得缩减岗位。';
 if(n===6)a.desc='先垫钱开铺，明年才可能分成。日后有机会投标、研发设备，甚至用技术换港企股份。';
 if(n===9)a.desc+='本地老工人没了活，拿了证也可能得去邻港找活。';
 if(n===11)p.quote='“公司账上的钱，不能拿回家过日子。可银行让你签字的时候，两本账就连在一起了。”';
}
// Small scenes on an integer grid. Repeat the same workshop at the tender.
function woodcut6(kind,lit=true){
 const ink='#192e40',metal='#597888',cream='#ffefc1',light='#ffbd60',red='#c55036',teal='#267568',sky='#b6d6cc';
 let art='';
 const r=(x,y,w,h,c)=>{art+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'};
 r(0,0,96,44,sky);r(0,19,96,20,'#ebc493');r(0,33,96,11,metal);
 r(72,6,9,13,cream);r(70,8,13,9,cream);
 for(let i=0;i<15;i++){let h=5+i*7%14;r(i*7,33-h,6,h,'#71969c');r(i*7+1,35-h,2,2,cream)}
 for(let i=0;i<15;i++)r(i*37%91,34+i*3%10,5,1,i%3?sky:light);
 const worker=(x,y,c)=>{r(x,y+3,6,6,ink);r(x+3,y+4,4,4,'#e19366');r(x+2,y,4,2,c);r(x,y+1,7,3,c);r(x,y+3,9,1,ink);r(x,y+8,6,5,c);r(x+1,y+13,2,3,ink);r(x+5,y+13,2,3,ink)};
 if(kind==='shop'||kind==='home'){
  const house=kind==='home',open=lit||house;
  r(0,36,96,8,ink);r(11,14,57,23,ink);r(13,16,53,20,'#b46749');
  if(house){for(let j=0;j<6;j++)r(9+j*4,14-j*2,62-j*8,2,j===0?ink:red);r(31,22,12,14,ink);r(33,24,8,12,teal);r(38,30,2,2,light)}
  else{r(8,10,63,6,ink);r(10,11,59,3,teal);r(16,18,31,18,ink);
   for(let j=0;j<(open?2:9);j++)r(17,18+2*j,29,1,metal);
   if(open){r(21,23,22,1,light);r(18,31,18,4,teal);r(22,28,2,4,cream);r(26,26,2,6,red);worker(36,21,light)}
   else{r(28,26,8,4,red);r(29,27,6,2,cream)}}
  for(let x of house?[17,50]:[50]){r(x,20,13,10,ink);for(let i=0;i<2;i++)r(x+2+5*i,22,4,6,open?light:metal)}
  worker(73,23,red);if(open)worker(83,22,light);
 }else if(['keys','bond','seal'].includes(kind)){
  r(0,0,96,44,ink);r(0,34,96,10,'#354759');
  for(let i=0;i<19;i++){r(i*31%94,2+i*19%29,1,1,light)}
  r(31,7,36,33,metal);r(29,5,36,33,cream);r(32,8,30,27,'#f3d9a2');
  for(let i=0;i<4;i++)r(36,11+i*5,22-i*3,2,i===0?teal:metal);
  r(50,24,10,8,kind==='bond'?red:teal);r(52,26,6,4,cream);r(54,24,2,9,kind==='bond'?red:teal);
  if(kind==='seal'){
   r(0,0,96,44,ink);r(0,17,96,9,'#744941');r(0,23,96,5,'#c5724b');r(0,28,96,16,'#2d5664');
   r(8,10,2,18,ink);r(3,10,17,2,ink);r(83,8,2,20,ink);r(74,8,17,2,ink);
   for(let i=0;i<28;i++)r(i*41%92,30+i*3%14,4,1,i%4?metal:light);
   r(19,28,60,6,ink);r(22,34,54,2,red);r(25,26,47,3,cream);r(31,13,35,3,cream);
   r(32,16,2,10,ink);r(63,16,2,10,ink);r(47,4,2,9,cream);r(49,4,9,4,red);
   for(let i=0;i<3;i++)worker(36+i*9,11,[red,light,teal][i]);
  }
  if(kind==='keys'){r(13,21,9,10,light);r(15,23,5,6,ink);r(21,25,19,3,light);r(33,28,3,3,light);r(38,28,2,3,light)}
  if(kind!=='seal')worker(73,24,light);
 }else{
  r(0,35,47,9,ink);r(9,8,4,27,ink);r(25,11,3,24,ink);r(3,8,56,4,ink);r(4,8,54,1,light);
  for(let i=0;i<9;i++)r(11+i*2,30-2*i,3,2,ink);
  r(15,4,7,8,red);r(17,5,4,2,light);r(49,12,1,8,ink);r(56,12,1,8,ink);r(45,19,15,6,red);
  r(47,32,45,5,ink);r(51,37,37,2,red);r(78,24,9,8,cream);r(80,26,8,2,ink);
  for(let j=0;j<3;j++)r(50+j*9,27,8,5,[light,teal,red][j]);
  if(lit)worker(32,20,light);else{r(28,17,13,8,ink);r(30,19,9,4,teal);r(32,20,5,2,cream)}
 }
 return '<svg class="cut6" viewBox="0 0 96 44" shape-rendering="crispEdges" aria-hidden="true">'+art+'</svg>';
}
function vignette6(kind,title,copy,lit=true){
 return '<div class="vignette6">'+woodcut6(kind,lit)+'<div><b>'+title+'</b>'+copy+'</div></div>';
}
function capacityLine6(cap,goal){
 const n=Math.ceil(Math.max(cap,goal)/5)+2;
 const stacks=Array.from({length:n},(_,i)=>{
  const x=i*9,fill=clip((cap-5*i)/5,0,1);
  return '<rect x="'+x+'" y="6" width="8" height="10" fill="#d0d5c9"/><rect x="'+x+'" y="6" width="'+8*fill+'" height="10" fill="'+(5*i>=goal?'#b16c32':'#28665f')+'"/>'+(fill===1?'<path stroke="#94b7a0" d="M'+(x+2)+' 8v6m4-6v6"/>':'');
 }).join('');
 const x=9*goal/5;
 return '<div class="capacity6"><svg viewBox="0 0 '+(9*n)+' 19" aria-hidden="true" shape-rendering="crispEdges">'+stacks+'<path d="M'+x+' 0v19m0-16h10" stroke="#ad4126" stroke-width="2"/></svg><small>每格 5 万吨　红旗是验收线</small></div>';
}
function scene6(s,n){
 if(n===3||n===10){
  const goal=n===3?124:renewalLine(s),q=s.cap>=goal;
  return vignette6('port','年运力 '+s.cap+' / '+goal+' 万吨 · '+(q?'已过线':'差 '+(goal-s.cap)+' 万吨'),
   '上年实运 '+s.eco.cargo+' 万吨。验收看运力，收入看实运。年末再投资赶不上这次验收。',s.auto!==0)+capacityLine6(s.cap,goal);
 }
 if(n===5)return vignette6('port',s.skill?'有维修证':'还没有维修证',s.skill?'自动化也需要人检修。以后能拿这张证去邻港应聘。':'没有技术岗兜底，撤班后更容易断工。以后还有机会再培训。',s.auto!==0);
 if(n===6)return vignette6('shop','码头西路 17 号','这间铺面若空着，三年后港企招标就少一个本地选择。',false);
 if(n===7)return vignette6('home','签约后每年要付多少','房贷 '+mortgageFor(s)+' 万，长租 '+rentFor(s)+' 万。周转款另算。');
 if(n===8)return vignette6('bond','公司的现金和周家的存款','借款进公司账。家庭靠股息积累现金，持股超过一半才能独自表决。');
 if(n===9)return vignette6('shop','码头西路 17 号 · '+(s.coop?'开门第三年':'空铺招租'),s.coop?'三年前林川垫钱开了店。签下订单，合作社就有机会把手艺做成产品。':'三年前工友没凑够钱。今天只剩外包和自建两份标书。',s.coop);
 return '';
}
function confirm6(s,n,o){
 if(n===7){
  const p=o.id==='advance'?Math.max(0,Math.ceil(s.price+3-s.cash)):0,rent=o.id==='rent';
  return '<div class="memo"><small>签字当天 · 还没发工资</small>交完'+(rent?'互助金':'首付')+'，手头剩 '+cent(s.cash+(rent?-2:p-s.price))+' 万。'+(p?'已计入借来的 '+p+' 万。2041 年到期本息约 '+(p+1)+'–'+(p+3)+' 万，提前还的部分会扣除。':'')+'从明年起，每年另付 '+(rent?rentFor(s):mortgageFor(s))+' 万。</div>';
 }
 if(n===9&&o.id==='local')return vignette6('shop','2036 年的投资有了回音','你在林家时出资开店，今天换你把订单交给这间铺子。');
 if(n===8||n===11){
  const share=s.share+({sell:-8,buyback:4,workers:-4}[o.id]||0);
  return '<div class="memo"><small>股东名册 · 本次交易</small>周家从 '+s.share+'% 变为 '+share+'%，'+(share>50?'可以单独表决。':'得争取其他股东的支持。')+'</div>';
 }
 return '';
}
const plans6=[
 [['维持现有安排','保留原来的住房安排和求职方式，不另签跨港检修合同。'],
  ['也去邻港求职','有维修证又碰到断工、透支或外包时，试签四年外港合同。全年班每年花 0.8 万通勤，也可能只排到零工。'],
  ['申请延长房贷还款期','不另签邻港检修合同。若透支，尝试把缺口并入新房贷，降低年供，但要重新还二十年。'],
  ['两条路都留着','允许跨港签约，也允许把透支转入房贷。通勤和手续费都要付，外港合同期间不能两头拿工资。']],
 [['不替公司签字','家庭不承担追偿。公司靠自己的抵押品过关，拿不到担保授信和配套投标资格。'],
  ['最多担保 30 万','公司先付 9 万认证费，每年再付 3 万。中标可多争取每年 14 万吨订单。'],
  ['最多担保 120 万','公司先付 31 万，每年再付 6 万。中标可多争取每年 32 万吨订单。缺口太大时，家里可能还不起。'],
  ['先给家里留 8 万','银行找上门时，家里现金至少有 38 万才担保 30 万。其余条件与小额担保相同，日后仍可能亏空。']]
];
function orderNote6(x,t){
 if(t===1&&x.plan111)return '<div class="memo"><small>2037 · 林川的决定</small>'+x.plan111.title+'。从 2038 年起执行。</div>';
 return '<div class="memo"><small>'+(t===1?'2037 · 林家':'2041 · 周家')+'的决定</small>'+plans6[t-1][t===1?x.workerPlan:x.creditPlan][0]+'。2042 年起按约定执行。</div>';
}
function orders6(x){
 return '<details class="orders6"><summary>林家和周家的长期安排</summary>'+[1,2].map(t=>orderNote6(x,t)).join('')+'</details>';
}
function mandate6(){
 const lin=term===1,own=s.house==='自住房';
 const info=lin?'从 2042 年起，持证才有机会跨港做检修。'+(s.skill?'你已经拿到证了。':'你还没有证，得先等转岗培训。')+(own?'透支时，最迟可在 2051 年办一次重排。新贷最多为房价的 78%，年息 4.5%，手续费 2%。只有年供下降且新借的钱够付手续费时才办理。':'你签了长租约，没有房贷需要重排。'):
 '公司将来现金转负、抵押物仍够时，银行才会来问一次。个人担保能换四年授信、减息和投标机会。即使投标失败也要付费。重整时先抵押清偿，剩下的缺口才轮到家里，最多追到签字上限。';
 const list=plans6[term-1].map(([title,desc],i)=>'<button class="option" data-plan="'+i+'"><span class="optLetter">'+'ABCD'[i]+'</span><span><b>'+title+'</b>'+(past?.end[lin?'workerPlan':'creditPlan']===i?'<span class="mi">上局的选择</span>':'')+'<span class="optText">'+desc+'</span></span></button>');
 $('#scene').innerHTML=actual(last())+sub(lin?'林家 · 餐桌边':'周家 · 银行来信',lin?'2037 年末':'2041 年末')+'<h1>'+(lin?'以后没活干，怎么办？':'你愿意用家产替公司担保吗？')+'</h1>'+vignette6(lin?'port':'bond',lin?'隔着一道海峡':'把两个账户连起来',lin?'邻港的机器也在换。那里缺技师，却未必常年有班。':'当年的公司贷款已经结算。这份承诺关系今后的新授信。')+'<p>'+info+'</p><div class="choices">'+list.slice(0,lin&&!own?2:4).join('')+'</div><p class="footnote">这一项随存档保留，不改变本届成绩。确认后进入大选。</p>';
 document.querySelectorAll('[data-plan]').forEach(btn=>btn.onclick=()=>{
  const i=+btn.dataset.plan,[title,body]=plans6[term-1][i];
  pop('年末安排 · 2042 年起生效','<h2>'+title+'</h2><p>'+body+'</p><p>'+info+'</p>'+actionButtons('再想一想','确认并去投票'));
  choose(()=>advance(i));
 });
}
function occurrence6(h,p){
 const t=study5data.stats;
 return '<div class="occurrence">按相同的十二年经济规则模拟 '+(t.plan.N/10000)+' 万局，玩家倾向前后做一致的选择。同名家庭结局占 '+prob4(t.planStory[story3(h).title],t.plan.N)+'，同类城市结局占 '+prob4(t.planCity[p.verdict],t.plan.N)+'。读完页末的信，可从你这一局再推演一万次。</div>';
}
function help6(){
 pop('一人一票 · 第六版','<h2>每人一票，谁扛得住一次失误？</h2><p>先当四年市长，再做四年码头工人，最后接管港企。换身份后，上一届的债和承诺还在。每届最后有一次大选，你只掌握 100 票中的一票。</p><p>选项给出估计，确认后结算。可用资金扣过基本开销，负数表示透支。点击「城市档案」能查旧账。</p><p>2037 年安排求职和住房，2041 年决定个人担保。结局页末有一封 2061 年的信。读到落款后，可让同一座城再过一万次这二十年。</p><p>进度只存在当前浏览器。到结局请复制复盘码，换设备也能在「存档」里找回。改写历史沿用原有行情。</p>');
}
