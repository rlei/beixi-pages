'use strict';
let game13;
const edition13=version=>version===13?'第十三版':version===14?'第十四版':version===15?'第十五版':'第十六版';
const law13=['低企业税','市民分红','市政府持股','居民信托','股份分到户'];
const titles13=['沈岚','林川','周砚'];
const motives13=[
 ['让港湾党赢得下一次市长选举。','让码头多运货，让更多人有工作，也有钱消费。','让最穷的家庭多攒些钱，缩小贫富差距。','给市里留下一笔能长期带来收入的资产。'],
 ['买得起房，每月还得起贷款，还有钱应急。','靠一份稳定的工作养家。','攒下学费，供孩子读完大学。','跟工友合伙做生意，让家里富起来。'],
 ['让周家继续控股，给公司留够周转金。','扩大公司规模，让周家持有的股份更值钱。','把钱投到港口以外，靠投资收益生活。','让员工也当股东，保住工作和收入。']
];
const requirements13=[
 ['看 2033 年的选举。港湾党胜选，沈岚就能连任。',null,'最穷的 40 户平均净资产比开局高，这些家庭占全城财富的比例至少提高 2 个百分点。','公共净资产至少 240 万元，市政府能自己决定预算。'],
 ['有自己的房子，还能留出应急钱。','过去四年至少三年有稳定工作，年底工作稳定，还有应急钱。','手里的钱加上教育金，至少 11 万元。还清了周转借款和重组后的欠款。','入股维修合作社，家里净资产至少 10 万元，还有应急钱。'],
 ['周家持股过半，公司还清到期借款后至少还有 600 万元现金。','公司比接手时增值至少 35%，周家的股份至少值接手时家产的 1.2 倍。公司没有透支。','按每年提取 3.5% 算，港外投资每年能拿出至少 12 万元。家产比接手时至少多 10%。','员工持股至少 4%，本港至少有 1,000 个岗位，港口工人家庭的平均劳动收入不低于接手时。公司没有透支，周家家产不低于开局。']
];
const after13=[
 ['此后不再考核连任。',null,'最穷的 40 户平均净资产仍高于开局，财富占比比开局至少提高 4 个百分点。','公共净资产至少 360 万元，市政府能自己决定预算。'],
 ['有自己的房子，还有应急钱。','过去二十年至少十五年工作稳定，最近三年能独立生活、收支平衡。年底工作稳定，还有应急钱。','孩子在国内或国外读完大学。','两代人合计净资产至少 50 万元，有应急钱。当年入股后，维修店仍在经营且累计净赚至少 4 万元，或创业估值达到 12 万元，或公司被收购后仍持有港口公司的股份。'],
 ['周家持股过半，没办过个人破产。公司现金至少 600 万元，经营正常。','公司比接手时增值至少 75%，周家的股份至少值接手时家产的 1.4 倍，公司经营正常。','港外投资仍能按相同比例每年提取至少 12 万元。两代人合计家产比接手时至少多 25%，周家没办过个人破产。','持股和岗位要求不变。最近五年的平均劳动收入不低于接手时，公司经营正常，两代人合计家产不低于开局。']
];
function criteria13(t,g,version=14){
 const show=late=>{
  const [freight,jobs,spend]=BX13.growth(version,late);
  return '实际货运量至少 '+freight+' 万吨，本港至少 '+jobs.toLocaleString('zh-CN')+' 个岗位，消费指数至少 '+spend+'。'
 };
 const both=!t&&g===1;
 const note=version===16&&t===2&&g===3?'2038 年可以把股份送给员工。2041 年还有一次机会，可以约定由公司每年出钱帮员工买股。公司须未经历重整、没透支，最近五年至少三年盈利。':version===16&&t===1&&g===0?'至少留 3 万元应急。2041 年底要还清周转款，考核时不能有未还清的重组债务。':both?'消费指数以 2030 年初为 100。':!t&&g===3?'公共净资产包括公共基金、政府和信托持有的资产，扣除市政府欠债。':t===1&&g!==2?'至少留 3 万元应急。租房也行，但不能借住。重组过的债要还清。到 2041 年，周转款也得还清。':t===2&&g!==2?'经营正常指公司没经历重整、没透支，最近五年至少三年盈利。':'';
 return '<b>2041 年</b>　'+(both?show(false):requirements13[t][g])+'<br><b>2061 年</b>　'+(both?show(true):after13[t][g])+(note?'<br>'+note:'')
}
function growthPanel14(h,late=false,live=false){
 const x=h.s,a=h.z?.row,need=BX13.growth(h.version,late);
 const now=live?[x.eco.cargo,x.jobs,x.eco.spend]:late?[a.cargo,a.jobs,a.spend]:[a.cargo41,a.jobs41,x.eco.spend];
 const unit=[' 万吨',' 个',''];
 const gap=need.map((v,i)=>v<=now[i]?'':['年货运量还差 '+fmt11(v-now[i])+' 万吨','还差 '+fmt11(v-now[i])+' 个岗位','消费指数还差 '+fmt11(v-now[i])+' 点'][i]).filter(Boolean);
 return '<div class="growth14">'+table6([BX13.goalNames(h.version)[0][1],live?'目前':'实际',(late?'2061':'2041')+' 目标'],['年货运量','本港岗位','消费指数'].map((label,i)=>[label,'<b class="'+(now[i]>=need[i]?'pos':'neg')+'">'+fmt11(now[i])+unit[i]+'</b>',fmt11(need[i])+unit[i]]))+
 (gap.length?'<p>'+gap.join('，')+'。</p>':'<p>三项都达到要求了。</p>')+
 '<small>船东验收看年运力，也就是码头一年最多能装卸多少货。市长的目标看实际货运量。消费指数以 2030 年初为 100。</small></div>'
}
function locked14(h,j){
 const x=h.s,fee=(h.mode==='prep'?[0,1.5,.6]:[0,5,1,4])[j];
 if(x.lin.board)return '家里还在借住，暂时不能参加。';
 if(x.lin.claim)return '先还清债务重组后的欠款，才能参加。';
 return '付完要留 5,000 元应急，还差 '+fmt11(fee+.5-x.cash)+' 万元。'
}
function lawName13(h){return law13[h.choices.find(v=>v.mode==='law')?.v]||'尚未表决'}
function chooseGoal13(panel,h){
 CityLens91.unmount();
 const t=h.term,x=h.s;
 if(!t&&started11!==x.seed&&!past){
  intro11(panel,x);
  panel.querySelector('.introLine11').innerHTML='<span>'+edition13(h.version)+' · 市长、工人和股东</span><strong>你希望给北汐留下什么？</strong>';
  panel.querySelector('[data-start11]').onclick=()=>{started11=x.seed;render();window.scrollTo(0,0)};
  return
 }
 const move=t?handoff11(t,x,h.log,[],13).split('<button class="primary stretch"')[0]+alternate13(h)+'</section>':
 '<section class="book11"><div class="kicker7">2030 年初 · 市政厅</div><h1>现在，你是市长沈岚</h1>'+art7(0)+'<p class="quote11">四年后，选民决定你能不能连任。到孩子们长大，北汐会变成什么样？</p>'+status7(0,x,0)+'</section>';
 panel.innerHTML='<div class="layout7 goals13">'+move+'<section class="q7"><div class="kicker7">人生目标　/　'+(t+1)+' · 3</div><h1>'+['你想兑现哪个承诺？','这几年，家里先顾什么？','你想把公司带向哪里？'][t]+'</h1><p class="lead7">点一下看要求，再点一次确认。2041 年看初步结果，2061 年看二十年后的变化。</p><div class="picks7">'+
 BX13.goalNames(h.version)[t].map((v,j)=>'<button class="pick7" data-pick7="'+j+'" aria-pressed="false"><span class="letter7">'+'ABCD'[j]+'</span><span class="label7"><b>'+v+(past?.commands[commands.length]===j?'<small>上局</small>':'')+'</b><span>'+motives13[t][j]+'</span><span class="terms13">'+criteria13(t,j,h.version)+'</span></span><i>›</i></button>').join('')+'</div></section></div>';
 let armed;
 panel.querySelectorAll('[data-pick7]').forEach(btn=>btn.onclick=()=>{
  if(armed===btn)return advance(+btn.dataset.pick7);
  const old=btn.getBoundingClientRect().top;armed=btn;
  panel.querySelectorAll('[data-pick7]').forEach(b=>{b.setAttribute('aria-pressed',String(b===btn));b.querySelector('i').textContent=b===btn?'确认':'›'});
  const top=btn.getBoundingClientRect().top;
  if(top<0||top+btn.offsetHeight>innerHeight-8)btn.scrollIntoView({block:'nearest'});else if(old!==top)window.scrollBy(0,top-old);
  chime([392])
 })
}
function page13(h){
 const {q,mode:k,term:t,log,s:x}=h,n=x.track.length;
 BX13.core.bind(h.B);
 const form=(pic,title,body,notes,fine)=>({pic,title,body,choices:q.labels.map((title,i)=>({title,desc:notes[i]})),fine});
 if(k==='law')return form(2,'自动化赚的钱，该怎么分？','公司想把钱用来扩建码头。失去工作的工人希望分到一部分利润。议会今天要表决。',[
  '公司少交税，能多拿些钱扩建。市里的税收会减少。','从自动化利润里拿钱，直接分给每户居民。公司赚得少，大家就分得少。','市里出钱入股，用股息补贴公共开支。财政困难时，市里可能得卖掉股份。','市里买下股份，交给信托替居民管理。股息一部分分给居民，一部分继续投资。','市里买下股份，平均分给每家。居民能卖股换钱，卖掉后就不再领这部分股息。'],
 '减税后企业所得税率为 10%，其余方案为 20%。市民分红还要拿出自动化利润的 35%。后三项由市里花 240 万元买下港口公司 12% 的优先股。居民信托每三年投票决定分多少。分到各家的股份可以在指定年份出售。');
 if(k==='reserve')return form(12,'市里要拿出一笔钱做长期投资吗？','明年船东就要验收码头。现在把钱投出去，能用来修铁路和保就业的钱就少了。',['今年不投资，留钱应付明年的开支。','基金赚钱时，市里每年能分一笔钱。投资亏了，市里也要承担损失。'],'基金每年把盈利的 35% 交给市财政，其余继续投资。');
 if(k==='prep')return form(7,'孩子放学后去哪儿？','工友们想把旧食堂改成孩子放学后能去的地方。要办起来，每家都得出点钱，或腾出时间。',['这次不参加，能多挣点工钱补贴家用。','今年少挣 1.5 万元。放学后有人陪孩子做功课，帮孩子准备升学。','花 6,000 元买工具。孩子能跟师傅学手艺，以后更有机会读职校。']);
 if(k==='education')return form(10,'给孩子留多少学费？','买房要付 '+x.price+' 万元首付。存进教育账户的钱，要等到 2055 年孩子升学时才能取出。',[
 '现在不花这笔钱。以后供孩子读书要靠那时的积蓄。','存 4 万元，另花 1 万元上辅导课。能拿来买房的钱少了。','花 1 万元给孩子补课，学费以后再攒。','存下 4 万元当学费，孩子自己复习功课。'],'交钱后家里至少要留 5,000 元。借住或还没还清重组债务时，暂时不能参加。孩子能否读大学还取决于成绩、意愿、录取结果和家里的负担能力。');
 if(k==='staff'){
  const b=h.B,emp=b.employees;
  const control=n=>x.share>50&&x.share-n<=50?'周家会失去单独表决权。':'周家的股息也会减少。';
  return form(15,'工人能拿到多少股份？','会计把股东名册放在桌上。'+(emp?'员工现在持股 '+fmt11(emp)+'%。':'员工还没有股份。')+'持股达到 4%，员工代表就能参与决定什么时候换无人吊机。',[
   '维持现在的比例。工会以后还可以争取五年购股协议，公司未必答应。',
   '员工马上持股 '+fmt11(emp+4)+'%，周家拿不到转让款。'+control(4),
   '员工先持股 '+fmt11(emp+2)+'%。'+(emp+2>=6?'以后跌破 6% 时再买。':'公司盈利且现金充足时，再向周家买股。')+'公司能用于扩建的钱会变少。'+control(2)
  ],'选第三项后，公司每个盈利年份最多用利润的 10% 按市价向周家买股，送给员工。每年最多增持 1 个百分点，公司要留 250 万元周转。员工持股达到 6% 就暂停。换股收购会稀释股份，跌破 6% 可以再买。公司重整后，原股东的股份归零，协议也终止。没有长期协议，工会仍可谈五年短约，每年最多用利润的 8% 购股，持股达到 5% 时暂停。');
 }
 if(k==='family')return form(15,h.version===16?'周家要不要让员工当股东？':'周家的股份要卖吗？','周家现在持有公司 '+x.share+'% 的股份。卖股的钱归周家，公司拿不到这笔钱。员工也希望成为股东。',[
 '周家继续持有手里的股份。以后公司赚得多，家里就分得多，公司亏损时也要承担风险。','买家按市价的九二折买。周家拿钱投资其他行业，在公司的表决权减少。','买家只肯出市价的八四折。周家能拿到更多现金，但很难再独自做决定。','周家把股份送给员工，收不到钱。员工可以分红，还能参与公司的决策。'],'持股过半才能独自表决。员工持股达到 4% 时有代表参与决策。公司若无力偿债、被迫重整，原来的股份可能变得一文不值。');
 if(k==='year'){
  const page=BX13.core.stories7(x,n);
  if(h.version===16){
   if(n===6&&page.choices.some(c=>c.tag==='maker'))page.title='和工友开店，还是先挣一笔钱？';
   if(n===7){
    const c=page.unavailable16.find(o=>o.id==='buy');
    if(c){
     const fees=['','刚存了 4 万元教育金，另交了 1 万元辅导费。','刚花了 1 万元给孩子补课。','刚存了 4 万元教育金。'][h.B.training13];
     if(fees)c.reason=fees+c.reason;
    }
   }
   if(n===9)for(const opt of page.choices)if(opt.id==='local'&&opt.tag==='patent'&&!(opt.cost.share<0))
    opt.desc=h.B.shopOnly?'港口公司出钱试用样机。维修店能拿到订单，林川仍按约定只经营这家店。':'港口公司出钱试用样机。维修店拿到订单后，林川更有机会另开公司。换股要等到收购时才会发生。';
   if(n===11&&!page.choices.some(o=>o.id==='workers'))page.body+='这笔钱安排好后，股东会还要讨论员工持股。';
  }
  return page
 }
 if(k==='mandate'&&t===2)return form(16,'愿意拿家里的钱替公司担保吗？','以后公司周转不开，银行可能要求周家担保才肯放贷。公司接到新订单的机会会增加，但还不上钱就得由家里赔。',[
 '家里不用替公司还债，公司也拿不到这笔额外贷款。','公司要付一笔费用。万一还不上贷款，周家最多赔 30 万元。','公司有机会接到更大的订单，费用也更高。周家最多赔 120 万元，可能因此破产。','银行来问时，家里有至少 38 万元现金才担保。否则放弃贷款。'],'从 2042 年起，公司透支且抵押物仍足够时，银行只问一次。担保期四年。小额担保和有条件担保的上限都是 30 万元。');
 const page=k==='mandate'&&t===1?BX13.core.question111(x):question7(x,n,t,k,log);
 if(k==='mandate'&&t===1){
  page.fine=page.fine.replace(/每年少付 ([^，。]+) 万利息/,'按当前利率每年少还约 $1 万元').replace('前四年各少还 1 万本金','前四年只付利息，暂缓偿还本金').replace('断工一年','工作不稳定的年份每年');
  page.body=(x.coop?'维修店能不能接到订单，要等明年招标。':x.union?'集体合同能保证外包补偿，不能保证年年有工作。':'邻港也在换无人吊机，今后的工作未必稳定。')+(x.lin.owner?'明年起，每年要还约 '+fmt11(x.lin.cost)+' 万元房贷。':'家里每年还得留钱付房租。');
  for(const c of page.choices){
   if(c.id==='save')c.desc=(x.track[5]==='route'&&!x.coop&&!x.exclusive?'继续在外地运货。':'先在北汐找工作。')+'不另交钱，失业时靠存款过日子。';
   if(c.id==='pay')c.desc='先还 '+fmt11(c.pay)+' 万元本金。以后每月还款会少些，家里能应急的钱也少了。';
   if(c.id==='defer')c.desc='交一笔手续费，前四年只付利息。月供暂时降下来，本金留到以后再还。';
   if(c.id==='pool'){c.title='加入工友互助会';c.desc='每年交会费。失业或只有零工时能领补助，最多领三年。'}
  }
 }
 if(k==='hearing'){page.title='银行缺钱，谁来出这笔钱？';page.body='工人要借钱买房，港口公司也要贷款更新设备。银行担心有些钱收不回来，想先多留一笔钱备用。'}
 return page
}
function recap13(h){
 const x=h.s,n=x.track.length,k=h.mode,B=h.B,last=h.log.at(-1);
 if(k==='result')return h.term===0?'从明年起，新一届市政府负责执行选举承诺。':'这次选举决定了下一届市政府怎么花钱。';
 if(k==='law')return '市长刚决定「'+last.title+'」。本港的岗位比年初'+diff11(x.jobs-1000,' 个')+'。';
 if(k==='reserve')return ['市里已经给工人发了补贴。','港口公司答应给学徒发工资。','市里已经答应替工人出学费。'][['grant','crew','school'].indexOf(x.track[1])]+'市财政余额为 '+fmt11(x.fund)+' 万元。';
 if(k==='prep')return (x.skill?'林川拿到了维修证。':'林川还没有维修证。')+'家里现在'+(x.cash<0?'已透支 '+fmt11(-x.cash):'有存款 '+fmt11(x.cash))+' 万元。';
 if(k==='education')return ['两年前林川没参加旧食堂的改建，保住了那笔工钱。','两年前办的书屋一直有人陪孩子做功课。','两年前工友们办了小工坊，孩子能跟着学手艺。'][B.prep]+(x.exclusive?'公司给了签约金，今年即使有稳定工作，工资也会低一档。':'');
 if(k==='education'&&B.v16&&x.coop)return B.shopOnly?'林川刚和工友商量好，只经营维修店。接下来要在学费和首付之间分配存款。':'林川刚入股维修店，准备以后开公司。教育金要到 2055 年才能取，暂时不能用来买房或创业。';
 if(k==='staff')return '股东会刚决定「'+last.title+'」。周家现在持股 '+fmt11(x.share)+'%。'+(h.goals[2]===3?'要实现「共同所有」，员工至少得持股 4%。':'');
 if(k==='family'&&h.version===16&&h.goals[2]===3)return '要实现「共同所有」，员工至少得持股 4%。今天可以直接送股，2041 年底还可以再谈。';
 if(k==='family')return '接手时公司有 '+fmt11(x.bank)+' 万元现金。公司和周家各有一本账。';
 if(k==='hearing')return x.contract?'码头通过验收，船东决定把主航线留在北汐。':'码头没通过验收，船东把主航线交给了邻港。';
 if(k==='vote')return !h.term?'明天是市长选举日。你还有最后一次机会调整竞选承诺。':h.term===1?'林川和周砚各有一票。工会的建议不影响你自己选择。':'周家的股份决定了在董事会能有多少票。到了投票站，你只有一票。';
 if(k==='mandate')return h.term===1?(x.loan?'除了房贷，2041 年还得一次还清 '+fmt11(x.loan)+' 万元周转借款本息。':x.lin.owner?'首付已经付了。房贷每十年调整一次利率。':'你选择了租房，手里的钱可以留着应急。'):'公司'+(x.bank>=0?'还有 '+fmt11(x.bank):'已透支 '+fmt11(-x.bank))+' 万元，周家持股 '+fmt11(x.share)+'%。';
 switch(n){
  case 0:return '船东将在 2033 年验收。要留住主航线，码头每年至少得能装卸 124 万吨货。';
  case 1:return '议会通过了「'+lawName13(h)+'」。'+(x.law===2?'市里今年要出资 240 万元入股。':'新税率从今年开始执行。');
  case 2:return (B.capital?'市里拿出 160 万元设立基金。':'市里暂时不设投资基金。')+'明年船东来验收码头。';
  case 3:return {housing:'去年市里出钱建平价房，工人买房要付的首付降了。',market:'去年市里卖了地，手里的钱多了，工人的购房首付也涨了。',yard:'去年西岸改做货运，码头能多装卸一些货。'}[x.track[2]];
  case 4:return (x.auto===0?'市长当年批准用无人吊机，林川失去了固定工作。':'市长当年保住的岗位里，有林川的工作。')+(x.training?'现在可以免费学维修。':x.apprentice?'现在可以当带薪学徒。':'学维修得自己交学费。');
  case 5:return ['这次没参加改建，家里留住了那笔工钱。','为了办书屋，林川少挣了 1.5 万元。','工友们办小工坊，林家出了 6,000 元。'][B.prep]+(x.skill?'你有维修证。':'');
  case 6:return x.union?'去年林川代表工友签了集体合同。公司外包得付补偿，明年工会还会公开支持一个党。':x.track[5]==='route'?'去年林川去了邻港带队，北汐码头取消了夜班。':'去年码头取消了夜班。'+(x.secure?'林川找到了稳定工作。':'林川没找到稳定工作。');
  case 7:return (B.college?'存了 4 万元教育金。':'')+(B.tutoring?'交了 1 万元辅导费。':'')+(!B.college&&!B.tutoring?'这次没另外给孩子留学费。':'')+(x.coop?'去年你和工友合伙开店，已经花了一笔钱。':x.exclusive?'签约金去年已到账，今年即使有稳定工作，工资也会低一档。':'');
  case 8:return (B.employees?'周家把公司 '+B.employees+'% 的股份送给了员工。':B.outside?'卖股所得的 '+fmt11(B.bookCost)+' 万元归周家，不能直接拿来扩建。':'周家没有转让股份。')+'船东将在 2040 年验收，要求年运力至少 165 万吨。';
  case 9:return x.debt?'去年借了改造款，2041 年公司要还 '+fmt11(x.debt)+' 万元本息。':x.track[8]==='sell'?'去年引入新股东，换来了改造资金，周家持股比例下降了。':'去年公司没借钱，改造款要从公司现金里出。';
  case 10:return (B.v16&&B.targets[2]===3?'验收要求每年至少能装卸 165 万吨。':'')+'去年选了「'+last.title+'」。'+(x.union&&x.track[9]==='out'?'公司按集体合同付了补偿金。':'')+'改造后年运力为 '+fmt11(x.cap)+' 万吨。';
  case 11:return x.renew?'去年通过验收，船东跟公司签了长期合同。':'去年没通过验收，公司只能接短期订单。'
 }
 return ''
}
function result13(t,x){
 const g=game13.goals[t],v=x.votes[t];
 const text=t===0&&g===0?v.winner===0?'连任成功，这条承诺已经兑现。':'沈岚未能连任。以后即使政党重新执政，这次选举的结果也不会改变。':t===1?'林家手头 '+money7(x.cash)+'，教育金 '+game13.B.college+' 万。周砚接下来的决定还会改变这家的生活。':t===2?'员工持股 '+fmt11(game13.B.employees)+'%，周家持股 '+fmt11(x.share)+'%。':'下一届要接手的市财政余额为 '+fmt11(x.fund)+' 万。';
 return '<div class="note7"><b>'+BX13.goalNames(game13.version)[t][g]+'</b>　'+text+'</div>'
}


// Revisit a law only when all later actions still exist in the alternate world.
function alternate13(h){
 const v=h.choices.find(e=>e.mode==='law').v,alt=v===1?3:1;
 const decision=h.moves.slice();decision[2]=alt;
 const heading='<details><summary>如果当年选了「'+law13[alt]+'」</summary>';
 try{
  const fixed=BX13.play(h.seed,decision,h.version);
  const mismatch=h.choices.findIndex((e,i)=>i>2&&(fixed.choices[i]?.label!==e.label||fixed.choices[i]?.mode!==e.mode));
  if(mismatch>=0)return heading+'<p>到了 '+h.choices[mismatch].year+' 年，能选的方案已经不同了。可以从市长那一届重玩。</p></details>';
  const labels=h.term===1?[['cash','存款'],['price','首付']]:[['bank','港企现金'],['share','周家持股']];
  return heading+'<p>保持原来的决定和行情，只换收益分配法。到这次换位时，'+labels.map(([k,label])=>label+diff11(cent(fixed.s[k]-h.s[k]),k==='share'?' 个百分点':' 万')).join('，')+'。</p></details>';
 }catch{return heading+'<p>换了政策，后续可选的安排也不同。可以从市长那一届重玩。</p></details>'}
 finally{BX13.core.bind(h.B)}
}
