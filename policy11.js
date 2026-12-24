'use strict';
// A seed fixes the opening and subsequent shocks. Promises, laws and capacity
// decide which consequences actually reach the council. No new RNG calls on replay.
function chain11(x,n,p,a,q){
 const has=tag=>x.promises?.includes(tag),drawAt=i=>draw(x.seed,11900+i);
 if(x.v111&&n===0&&draw(x.seed,14100)<1/3){
  if(drawAt(0)<.5)return q(10,'六点关门的托儿所','港口要改成全天卸货。托儿所六点关门，二十多位工人把夜班申请退了回来。',
   a('mixed','把托儿所开到夜里','市里出钱请老师值夜，港企只把一半泊位改成无人作业。',{fund:-92,jobs:35},'care111'),
   a('slow','让公司另开一班白班','保留老岗位，企业多付工资，卸船速度暂时提不上来。',{bank:-105,jobs:23,cap:-2},'days111'),
   a('robot','夜里全交给无人吊机','装船快了。夜班取消，白天的岗位不够分。',{jobs:-26,cap:5},'closed111'));
  return q(4,'海水漫过卸货线','涨潮时，旧码头的电缆泡了水。保险公司只肯赔一部分，船东在等复工日期。',
    a('slow','先修堤，让老班组复工','留下原班人马，市里承担堤坝维修费。',{fund:-175,jobs:26},'seawall111'),
    a('mixed','抬高一半泊位，另一半停工','市里和港企一起出钱，工人轮流上岗。',{bank:-47,jobs:8,cap:-3},'raised111'),
    a('robot','把货移到高地的无人码头','新港吞吐量大，原来的装卸工没了活，老堤还得修。',{bank:-108,cap:7,jobs:-21},'upper111'));
 }
 if(n===1&&(has('care111')||has('days111')||has('closed111')))return q(7,'带孩子去上课？',
   has('care111')?'托儿所延长了时间，夜校也来申请名额。空位只够开一个班。':has('closed111')?'夜班没了，回来报名学维修的家长问，教室旁边能不能腾一间屋看孩子？':'白班都排满了，技校的课也在白天。有工人想把培训挪到晚上。',
   a('school','在技校旁开晚托班','工人白天能挣钱，晚上免费学维修。市里得再雇人带孩子。',{fund:-94,jobs:24},'nightSchool'),
   a('crew','让公司带薪培训','不脱产，学徒能领工资。港企要添一笔开支。',{bank:-62,cap:3},'bench'),
   a('grant','把托育补贴发给家庭','钱到家里，怎么花自己定。上课和托育都得自费。',{fund:-55,cash:2},'relief'));
 if(n===1&&(has('seawall111')||has('raised111')||has('upper111')))return q(8,'旧港的水泵又停了',
   has('seawall111')?'堤修好了，泵站却还得靠人守着。守夜的几个电工明年就退休了。':'高处的货柜保住了，老街还在积水。码头和社区都来借电工。',
   a('crew','给泵站招一批学徒','港企出钱带新人，能轮流照看泵站和吊机。',{bank:-65,jobs:12},'bench'),
   a('school','为老街办免费电工班','市里负担学费。毕业后既能进港，也能给街坊做维修。',{fund:-61,jobs:35},'grid'),
   a('grant','赔偿住户，维修外包','家庭先拿到补偿，外地队伍干得快，但不带本地学徒。',{fund:-78,cash:1,cap:4,jobs:-21},'relief'));
 if(n===0)return [
 q(0,'夜班的最后一班车','末班车九点开走，码头十一点换班。公司说，接不到工人，就让无人吊机干到天亮。',
 a('mixed','把末班车延到午夜','市里补贴公交，部分夜班改用机器。',{fund:-58,jobs:29},'bus'),
 a('slow','让港企派车接送','公司先付车钱，老班组全部留下，吊机明年再换。',{bank:-82,jobs:22},'shuttle'),
 a('robot','夜里只开无人泊位','货船不用等人，夜班工人得另找工作。',{cap:4,jobs:-15},'dark')),
 q(1,'锁住的控制柜','厂家肯免费装一批无人吊机，条件是十年内只许他们维修。老电工拿着扳手问，以后坏了谁能开这个柜子？',
 a('robot','签十年独家合同','省下安装费，机器接管夜班，本地维修铺也要丢单。',{bank:130,jobs:-25},'vendor'),
 a('mixed','花钱买下图纸','市里出钱，部分老工人转去修新机器。',{fund:-78,jobs:30},'open'),
 a('slow','和邻港合建维修厂','先给老吊机延寿。港企要出资，老师傅能留下。',{bank:-68,jobs:19,cap:3},'jointShop')),
 q(2,'码头和医院抢电','新电缆明年才到。医院的新病房和无人码头都等着送电，变电站今夜只能接通一边。',
 a('slow','先给病房送电','码头靠人手卸货，船期延误，港企要赔钱。',{bank:-75,jobs:24},'clinic'),
 a('robot','让无人码头先开工','撤掉夜班，优先保船期。市里得替医院租发电机。',{fund:-95,cap:5},'generator'),
 a('mixed','错峰供电','轮流开机，部分工人转去白班。居民得忍受夜里的噪声。',{bank:-40,jobs:15,cap:-2},'noise')),
 q(4,'一张快到期的船票','邻港招走了一批吊机司机。渡轮今晚开，工会想在开船前听到市里的答复。',
 a('slow','给留下的司机补贴','市里替码头出一部分工资，暂缓裁员。',{fund:-125,jobs:36},'stay'),
 a('mixed','开通跨港通勤船','双方共用一批司机。市里出船钱，港企改造一半泊位。',{fund:-38,cap:3},'ferry'),
 a('robot','改用无人吊机','不用等人回来。撤掉夜班，港企把钱花在设备上。',{bank:-60,cap:6},'empty'))
 ][Math.floor(drawAt(0)*4)];
 if(n===1){
  if(has('vendor'))return q(13,'一颗螺丝也不能换','吊机报警，厂家说最快下周派人。电工会修，可拆封条就要赔违约金。',
   a('crew','认下原厂的培训费','港企再付一笔钱，学徒能领工资。维修仍得找厂家。',{bank:-65,cap:3},'locked'),
   a('school','解约，给技校买设备','市里出违约金，工人免费学。以后本地也能接维修单。',{fund:-74,bank:-42,jobs:33},'open'));
  if(has('open')||has('jointShop'))return q(9,has('open')?'图纸摊上了课桌':'两座港口，一间车间',has('open')?'图纸买回来了，能看懂的只有几位老师傅。第一批学员该跟谁学？':'邻港愿意分一半订单，条件是两边的学徒都能进厂。北汐的工人已经在门外等了。',
   a('crew','把订单交给老班组','公司付学徒工资，优先带本地人，外港订单会少些。',{jobs:20,cap:-2},'bench'),
   a('school','办两港通用的技校','市里付学费，证书在对岸也能用。',{fund:-30,cap:6},'crossCert'),
   a('grant','先给工人发安置费','现钱能救急，车间缺人，只好把一部分活让出去。',{cash:2,fund:-54,jobs:-28},'relief'));
  if(has('bus')||has('shuttle')||has('dark'))return q(8,has('dark')?'空下来的候车室':'回程车上还有空位',has('dark')?'停了夜班，候车室空了。失业的工人打听，能不能把这里改成教室？':(has('bus')?'午夜公交':'公司的接送车')+'回城时经过技校。校长说，肯把车停到校门口，就能多开一班夜校。',
   a('school','开免费夜校','市里出钱，让工人少跑一趟。往后学技术能少花些生活费。',{fund:-62},'nightSchool'),
   a('grant','把钱换成临时生活费','今年先帮家里渡过难关，明年上课得自费。',{cash:1,fund:-31},'relief'),
   a('crew','交给港企办学徒班','公司承担工资，只教码头用得上的技术。',{bank:-32,jobs:14},'bench'));
  if(has('clinic')||has('generator')||has('noise'))return q(7,'新电缆到了',has('generator')?'医院终于退了发电机。市里欠着租金，转岗预算只够再办一件事。':has('noise')?'居民不肯再听半夜的吊机声。新线接好后，谁来值守白班？':'病房已经启用，码头准备接电。谁来照看新设备？',
   a('crew','让港企招电工学徒','公司付工资，改造加快。',{bank:-47,cap:6},'bench'),
   a('school','免费教工人检修电网','社区也能招到电工，市财政要多负担一笔。',{fund:-52,jobs:38},'grid'),
   a('grant','给受影响的家庭发钱','居民拿到补偿，港企另请外地人。',{bank:-52,jobs:-20,cash:1},'relief'));
  return q(11,'对岸也在裁人',has('stay')?'留下的司机工资补贴快到期了。':has('ferry')?'通勤船的月票刚印好，邻港就把招聘告示撕了。':'离开的司机又坐船回来了，邻港也用上了无人吊机。',
   a('grant','发三个月过渡费','让工人先有钱过日子，明年再自己找活。',{fund:-35,cash:1},'relief'),
   a('school','和渡轮公司合办技校','市里出学费，两岸都认这张证。',{bank:-58,fund:40},'crossCert'));
 }
 if(n===2){
  if(x.fund<300&&drawAt(2)<.68)return q(2,'市里还发得出工资吗？','上一笔拨款刚出去，财政局就来催卖地。西岸还有一排旧宿舍。',
    a('market','带着宿舍一起拍卖','立刻补预算，工人搬家，买房也更贵。',{fund:56,jobs:-12},'luxury'),
    a('yard','把仓库租给港企','保留宿舍，港企付租金。货车能少绕一段路。',{bank:-75,cap:4},'road'));
  if(has('relief'))return q(3,'补贴没能留住租客','租金一涨，去年的安置费很快就花完了。西岸房东想把旧楼整片卖掉。',
   a('housing','接下旧楼改成合作住房','压低首付，市里承担翻修费。',{fund:58,jobs:14},'renovate'),
   a('yard','改建仓库，给租客搬家费','货车有了去处，住户得重新找房。',{fund:-72,cash:1},'road'),
   a('market','交给开发商','卖地能补回安置费，下一批购房者得多掏钱。',{fund:30},'luxury'));
  if(x.law===2&&drawAt(2)<.7)return q(15,'市政府的第一次股东会','市里入股后有了发言权。港企想租下西岸地块，工会希望先建宿舍。',
   a('yard','支持扩建堆场','港企出钱赶工，市里收租，工人还得等房。',{bank:-90,cap:6},'road'),
   a('housing','让公司合建职工住房','工人少付首付，市里和公司一起出资。',{fund:112,bank:-130,jobs:19},'renovate'));
  if(has('bench')||has('grid')||has('crossCert')||has('nightSchool'))return q(3,x.apprentice?'学徒住在工具间':'校门口的招租单',x.apprentice?'第一批学徒拿了工资，还是租不起附近的房子。港企正好想买下技校旁边的旧厂房。':'课还没上完，学员们先被涨租的房东赶了出来。技校旁的旧厂房能不能住人？',
   a('housing','把旧厂改成平价公寓','市里承担改造费，工人更容易买房。',{fund:38,jobs:14},'renovate'),
   a('market','拍卖厂房兴建商住楼','市里能收一笔钱，房价会上去。',{fund:52},'luxury'),
   a('yard','开实训仓库','公司招人，货物周转更快，住宿还得自己想办法。',{bank:-42,cap:4,jobs:16},'road'));
  return p;
 }
 if(n===3){
  const gap=124-x.cap;
  if(gap>0)return q(4,has('road')?'货到了，船还在等':'还差一张验收单',(has('road')?'西岸通车了，泊位却跟不上。':x.track[2]==='housing'?'房子动工了，扩港的钱还没着落。':'土地款到账，船东也到了。')+'年运力还差 '+gap+' 万吨。船东只肯多等一个月。',
   a('rail','市里接通货运专线','扩容快，市里得动用储备金。',{fund:has('road')?76:0},'link'),
   a('private','港企租一条浮桥','公司出钱，能不能赶上验收还得看潮水。',{bank:x.law===2?30:-25},'pier'),
   a('wait','放弃抢单，留住维修队','接受失去主航线，市里改出钱保一批本地工作。',{fund:-108,jobs:74},'shelter'));
  if(x.track[2]==='housing')return q(3,'新房钥匙交给谁？','主航线的运力已经够了。第一批住房收到两摞申请，一摞来自失业工人，一摞来自刚到港的技师。',
   a('wait','优先安置失业家庭','市里再补贴一笔搬家费。招技师得另想办法。',{fund:-122,cash:x.auto===0?2:0},'shelter'),
   a('private','让港企包租，招技师扩建','港企出钱扩容，本地工人还得等下一批房。',{jobs:43,bank:28},'specialists'),
   a('wait','公开抽签','不再追加预算，给下一届留些钱。',{},'lottery'));
  if(x.track[2]==='yard')return q(8,'仓库里的第一场罢工','西岸的仓库开门了，运力也够了。工人不肯再签按天结算的合同，货车一直堵到桥头。',
   a('wait','港企改签长工','多留一批本地岗位，企业承担工资，工会更容易动员。',{jobs:68,bank:-155},'organize'),
   a('private','调外地设备进场','公司花钱继续扩容，一部分本地工人得走。',{jobs:-64,bank:55},'bypass'),
   a('wait','市里补贴轮班','多几个人有活干，市财政出钱。',{jobs:36,fund:-88},'shareWork'));
  return q(2,'卖地的钱还剩一笔','运力已经够了。房价涨了，工人要求补贴。董事会也在等这笔钱，想赶在邻港前面开第二条线。',
    a('wait','给搬家的租户补贴','市财政出钱，租房家庭多一笔积蓄。',{fund:-136,cash:2},'shelter'),
    a('rail','把卖地款投进铁路','市里再添一笔，给下一轮竞争留足运力。',{jobs:22},'link'),
    a('wait','先留着应急','保留市里的钱，不再给住户补贴。',{},'reserve11'));
 }
 if(x.v111&&n>=4)p=more111(x,n,p,a,q);
 if(n===4){
  if(x.v111&&has('care111')&&has('nightSchool'))p.body+='技校旁边有晚托班，孩子可以跟着来。';
  if(x.training&&!p.choices.some(o=>o.id==='learn'))p.choices.push(a('learn','去技校报到','市里免学费，日常开支得自己出。'));
  for(const o of p.choices)if(o.id==='learn'&&has('nightSchool')){
   o.cost.cash=(o.cost.cash||0)+1;o.desc=(x.v111&&o.tag==='noCar111'?'卖车补贴家用，以后去邻港得换车。':'')+'市里开了免费夜校，白天还能接活。';
  }
 }
 if(n===5){
  if(!p.choices.some(o=>o.id==='union'))p.choices.push(a('union','回码头替工友谈判','放弃一笔工钱，换取夜班和外包补偿。',{cash:-1}));
  const u=p.choices.find(o=>o.id==='union');
  u.title='工会 · '+u.title;
  u.desc+='签约后，工会将号召大家投给同一党。';
  if(has('organize')){u.cost.cash=(u.cost.cash||0)+1;u.desc+='西岸的工友愿意补贴误工。'}
 }
 if(n===5&&x.skill&&has('crossCert')){
  const o=p.choices.find(o=>o.id==='route');
  if(o){o.desc+='两港都认这张证，能多领技术津贴。';o.cost.cash=(o.cost.cash||0)+2}
 }
 if(n===9&&has('open'))for(const o of p.choices)if(o.id==='in'){
  o.cost.bank=(o.cost.bank||0)+64;o.desc+='当年买下的图纸省了一笔授权费。';
 }
 return p;
}
function unionCall11(x,t){
 if(!x.v11||!x.union||!t)return null;
 const shortage=t===2&&x.track[9]!=='out'&&!x.renew&&x.bank<400;
 const reason=shortage?'没续上长约，公司手头又紧。工会想先争取扩港订单。':t===2&&x.track[9]==='out'?'外包补偿拿到了，工友想争取一份长期工作。':t===2&&x.track[11]==='workers'?'工人有了董事席位，想多保住一些本地岗位。':'林川牵头签下集体合同，工友想保住夜班。';
 return {party:+shortage,reason,members:0,backers:0,changed:0,
  rate:clip(.24+(x.promises.includes('organize')?.12:0)+(x.track[9]==='out'?.12:0)+.20*draw(x.seed,11907+t),.22,.64)};
}
function unionResult11(v){
 const u=v.union11;
 if(!u)return '';
 return '工会团结投票 · '+u.members+' 户工友中，'+u.backers+' 户投给了'+parties[u.party]+'。'+(u.changed?'其中 '+u.changed+' 户听了工会的建议，改投'+parties[u.party]+'。':'没有人因此改投另一党。')+(u.tipped?'少了这次动员，胜出的会是'+parties[1-v.winner]+'。':'这次动员没有改变胜负。');
}

// BX111: a household contract starts next year. Keep the 2037 election
// separate from the first payment, and record which offer the family took.
function offers111(x){
 const f=x.lin,own=!!f?.owner,cert=x.skill;
 const entries=[
  {id:'save',title:own?'留足现金，按原计划还贷':'保留积蓄，先接手里的活',
   desc:(x.track[5]==='route'&&!x.coop&&!x.exclusive?'继续跑外运。':'留在北汐找活。')+'不另签合同，断工就靠存款撑过去。'},
  {id:'cross',title:cert?'投简历到邻港检修队':'自费考证，去邻港应聘',
   desc:(cert?'先付跨港登记费。':'先交学费，考过才能应聘。')+'一旦录用，四年内只接对岸的活，自己出船票。'}
 ];
 if(own){
  const pay=cent(Math.min(6,Math.floor(Math.max(0,x.cash-3-x.loan)*.8),Math.floor(f.principal*.5)));
  if(pay>=3){
   const cut=cent((f.cost-1)*pay/f.principal);
   entries.push({id:'pay',pay,cut,title:'拿一笔积蓄提前还贷',desc:'少欠一笔本金，往后每年少付利息。万一停工，手里的钱也少了。'});
  }else entries.push({id:'defer',title:'和银行谈四年只付利息',desc:'先把月供降下来，给家里留点钱。本金一分没少，还款要往后延。'});
 }
 entries.push({id:'pool',title:'加入工友的断工互助会',desc:'每年交会费。没工开或只接到零活时能领补助，工作一直稳定就领不到。'});
 return entries;
}
function question111(x){
 const choices=offers111(x),f=x.lin,pre=choices.find(v=>v.id==='pay'),owe=f.owner,course=!x.skill;
 const title=owe?(pre?'刚拿到钥匙，存款怎么用？':'房贷下个月就要扣了'):x.house==='借住'?'搬出去之前，靠什么过渡？':'租约签完，下一笔钱花在哪儿？';
 const body=(x.exclusive?'签约金只发这一次。':x.coop?'修理铺明年有没有订单，还得等港企开标。':x.union?'集体合同管得了外包补偿，管不了每年有多少活。':'邻港又添了一批无人吊机。')+(owe?'家里每年要还 '+f.cost+' 万房贷。':'家里还得留出住处的钱。')+'明年起，你想先顾哪一头？';
 const transport=x.promises.includes('noCar111')&&!x.promises.includes('near111')?1.1:.8;
 const fine=(course?'检修课学费 2 万，考过才有资格。':'跨港登记费 0.6 万。')+'录用后每年花 '+transport+' 万通勤，四年期满后可以再应聘。'+
 (pre?'提前还贷 '+pre.pay+' 万，每年少付 '+pre.cut+' 万利息。':owe?'前四年各少还 1 万本金，首年另付剩余本金的 2% 作手续费。':'')+
 '互助会从 2038 年到 2045 年每年收 0.6 万。断工一年补 2.4 万，最多补三年。';
 return {pic:owe?10:8,title,body,choices,fine};
}
function contract111(x,i){
 const o=offers111(x)[i];
 if(!o)throw Error('choice');
 return {...o,fare:x.promises.includes('noCar111')&&!x.promises.includes('near111')?1.1:.8,course:!x.skill,fees:0,aid:0,paid:0,years:0,away:0,started:0,claims:0};
}
function closePlan111(before,x,n,f,w){
 const c=x.plan111={...before.plan111},year=2030+n,first=n===8;
 let message='',fee=0,payout=0;
 if(c.id==='cross'){
  if(first){
   fee=c.course?2:.6;
   if(c.course){
    x.skill=draw(x.seed,13003)<(.61+(x.training?.14:0)+(x.apprentice?.07:0));
    message=x.skill?'自费考到了维修证。':'这次没考过，暂时去不了邻港。';
   }
  }
  if(x.skill&&!c.started&&draw(x.seed,13020+n)<(.27+(x.track[9]==='out'?.16:0)+(!w.secure?.12:0))){
   c.started=year;c.years=4;
  }
  if(c.years>0){
   c.years--;c.away++;fee=cent(fee+c.fare);
   const full=draw(x.seed,13050+n)<.83;
   w.secure=x.secure=full;x.employed=full;
   w.pay=full?6+Math.sign(band(draw(x.seed,13070+n))):1;
   w.station=x.station=full?'外地检修':'外地零工';
   w.why='邻港合同生效，放弃本港工钱。'+(full?'在对岸修设备。':'对岸也只有零工。')+'船票自付。';
  }else if(x.skill)message+='邻港还没招人，先做原来的工作。';
 }
 if(c.id==='pay'&&first&&f.owner){
  f.principal=cent(f.principal-c.pay);f.cost=cent(f.cost-c.cut);
  f.cash=cent(f.cash-c.pay);c.paid=c.pay;
  message='提前还了 '+c.pay+' 万本金，以后每年少付 '+c.cut+' 万利息。';
 }
 if(c.id==='defer'&&f.owner){
  if(first)fee=cent(.02*f.principal);
  message='宽限期内只付利息，本金没减少。';
 }
 if(c.id==='pool'){
  fee=.6;
  if(!w.secure&&c.claims<3){payout=2.4;c.claims++}
  message=payout?'断工互助会补了 2.4 万。':'这年没领到互助金。';
 }
 c.fees=cent(c.fees+fee);c.aid=cent(c.aid+payout);
 w.why+=message+(fee?'另付 '+fee+' 万。':'');
 w.planFee=fee;w.planAid=payout;
 return cent(payout-fee);
}

// Keep a promise on both sides of the counter. Each offer has a cost now
// and either a contract term, a position, or a call-back in the next term.
function more111(x,n,p,a,q){
 const has=k=>x.promises.includes(k),roll=draw(x.seed,14000+n);
 if(n===4&&roll<.47){
  if(x.apprentice)return q(7,'师傅只带最后一届','老师傅面前摆着两张工牌。学徒的工资少些，干满一年能考证。另一张是邻港拆机队的，今天就付路费。',
   a('work','接下旧工具箱','跟着师傅学维修，今年少挣些。带完这一届，他的客户也要找人接手。',{cash:-1,bank:-32},'tools111'),
   a('away','上船拆旧吊机','赶上这一批，先领安家费。对岸拆完了，活也就没了。',{cash:2,cap:-2},'ferry'),
   a('learn','去学电路设计',x.training?'学费全免，家里的日常开销还得自己出。':'自己交学费，想给新吊机设计配件。',{cash:-1},'bench'));
  return q(10,'家里只剩一把车钥匙','城南的工作要天不亮就出门。家里商量，车留给林川，还是卖掉换一笔学费？',
   a('learn','卖车上技校',x.training?'学费免了，卖车款能补贴家用。以后跨港得多倒一趟车。':'卖车抵一部分学费，以后跨港得多倒一趟车。',{cash:2},'noCar111'),
   a('work','留下车，接码头急单','要付油钱，招工时能赶上第一班。',{cash:1},'driver111'),
   a('away','和人拼车去对岸','凑钱买月票，靠邻港的活过渡。',{cash:-1},'ferry'));
 }
 if(n===5&&has('driver111'))return q(8,'副驾驶还空着','以前同班的师傅也没了活，问能不能搭车。工会想把几辆私家车凑成接驳队。',
  a('union','开车接送工友','一起签集体合同，保住夜班。油钱自己出一半。',{jobs:21,cash:-1,bank:-42},'rides111'),
  a('lead','自己竞聘带班','多拿一份出车津贴，同班的工友得另找工作。',{cash:2,bank:-48}),
  a('route','带大家改跑外运','车队能拿到外港订单，本港少了几位熟手。',{cash:1,jobs:-20},'ferry'));
 if(n===6&&(has('tools111')||x.union&&roll<.52))return q(9,has('tools111')?'师傅的最后一本通讯录':'夜班的维修单',has('tools111')?'老师傅把通讯录放在工具箱里，最上面是码头的电话。厂里肯出钱买下这批老客户。':'夜班保住了，维修却还是找外地人。工友们想联手接单，厂里也来找人谈买断。',
  a('repair','合伙接下整条维修线','先付设备押金。港企招标时，合作社可以提出按订单换股份。',{cash:-1,cap:2},'tender111'),
  a('bonus','把客户交给港企','公司付一笔签约金，今后接单得听厂里的。',{cash:2,bank:-70},'book111'),
  a('overtime','替师傅收尾，不接店','最后挣一笔工钱，往后也不用承担店租。',{cash:1}));
 if(n===7&&has('noCar111')&&roll<.72){
  const rent=a('rent','长租技校旁的旧公寓','离车站近，通勤方便，往后少一笔换乘费。',{cash:-1},'near111');
  const opts=[rent];
  if(x.cash>=x.price)opts.push(a('buy','买下远郊的小户型','免去租金，步行去车站要多花半小时。'));
  if(x.cash<x.price+3)opts.push(a('advance','借周转款，保住买房资格','手上能多留一点钱，四年后得连本带息还。'));
  return q(3,'卖车以后，最后一班车就很要紧','技校旁的老楼有房出租，能买得起的小户型却在郊外。',...opts);
 }
 if(n===8&&roll<.44&&x.law!==2)return q(12,'谁先拿到下一个泊位？','扩建批文只差一笔配套资金。船东愿意出钱，但要优先靠泊。银行想用一份本地招工保证换低息。',
  a('sell','让船东出资入股','让出表决权，换来新泊位。其他船只得排队。',{bank:-82,cap:5},'berth111'),
  a('loan','签下保岗贷款','少付利息，条件是明年不能把装卸整包外送。',{debt:-46,jobs:24,bank:-26},'hire'),
  a('save','暂借邻港设备','不借钱、不让股，先付租金。明年续租还得看对岸的脸色。',{bank:-76,cap:4},'lease111'));
 if(n===9&&has('tender111')){
  const bids=[a('local','让合作社集体入股','公司少付现金，周家让股。股份归合作社，林川少领现钱。',{bank:65,share:-3,cash:-3,cap:1},'patent'),
    a('in','自己开维修车间','多花设备款，技术和岗位留在港内。',{bank:-54,jobs:38},'stable')];
  if(!has('hire'))bids.push(a('out','把装卸和维修打包招标','扩容快，合作社没拿到订单。'+(x.union?'还得按合同付补偿。':'本地岗位减少。'),{bank:34,jobs:-30}));
  return q(9,'标书上有林川的签名','三年前，工人们把积蓄押在一条维修线上。今天他们递来另一份报价，愿意拿部分货款换股份。',...bids);
 }
 if(n===9&&has('book111')){
  const options=[a('in','重开厂里的夜间维修站','沿用老客户名单，省下招揽客户的开支，还要给夜班付工资。',{bank:74,jobs:12},'stable'),
   a('in','只留技术骨干，买新设备','压缩用工，花钱换运力和下一轮竞争的先机。',{bank:-50,jobs:-27,cap:4},'upgrade')];
  if(!has('hire'))options.push(a('out','把名单和业务一起转出去','回收一笔钱，撤掉本地维修班。'+(x.union?'按合同付补偿。':''),{bank:65,jobs:-21}));
  return q(13,'老客户在等一个电话','财务翻出了林川当年转让的客户名单。几家老船厂想续约，条件是半夜也叫得到人。',...options);
 }
 if(n===10&&(has('lease111')||has('berth111'))){
  const lease=has('lease111');
  return q(4,lease?'邻港来收设备了':'船东要插队',lease?'租来的设备今天到期。验收还没结束，谁去顶这个缺口？':'出资的船东要先卸货。其他客商等不到泊位，开出了违约账单。',
    a('rentgear',lease?'加价续租，再添浮吊':'另租浮吊，给其他船腾位','公司付一笔高价，能赶在验收前多卸货。',{bank:-78}),
    a('hire','把夜班交给本地班组','多开一班，工资要付好几年。',{bank:-53,jobs:24},'stable'),
    a('hold',lease?'退租，让船等':'赔钱保住原来的顺序','放弃临时设备，接受运力减少。',{cap:-4,bank:lease?0:-38}));
 }
 if(n===11&&x.union&&roll<.52)return q(15,'工会拿出了一份认购书','工人愿意自掏腰包认购新股，代价是一个董事席位。周家也可以把这笔钱花在下一轮自动化上。',
   a('workers','让员工出资入股','公司补进现金，周家进一步稀释股权。工会争取到保岗承诺。',{bank:203,share:-2},'stable'),
   a('reserve','留住表决权，先升级设备','不让股，多花改造费，下一轮竞争时更有把握。',{bank:-184},'upgrade'),
   a('reserve','先不签，保留周转金','暂不扩建，也不给工人新承诺。'));
 return p;
}
