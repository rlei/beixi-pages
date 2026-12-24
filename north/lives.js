'use strict';
// Stable spatial vocabulary. Only observed states from this save are used.
const Lives27=(()=>{
 const sites=[
  ['第七码头',572,228,275],['北汐技校',218,85,198],['西岸旧仓',115,226,205],
  ['钟楼商街',318,123,195],['市政厅',412,85,211],['北汐银行',478,46,201],
  ['北坡旧里',131,140,214],['机修厂',500,141,219],['港西产业园',359,214,220],
  ['南堤渡口',269,329,237],['社区诊所',211,188,203],['跨海大桥',687,109,245],
  ['海堤公园',32,198,217],['外港',669,290,315],['北坡新区',121,63,184]
 ];
 for(const a of sites)a[2]+=96;
 sites.push(['北汐大学',402,93,185],['北岭体育场',210,104,197],['航天研发中心',114,48,193],['海上风电基地',637,375,290]);
 const nZones=[15,10,16,17,18],nNames=['北汐大学','北汐综合医院','北岭体育场','航天研发中心','海上风电基地'];
 const words=['技校继续开课，大学开始招收第一届学生。','老诊所留在原址，新病区接收了第一位病人。','第一场比赛结束后，球场旁的小店还开着门。','实验室接通了地面天线，第一批航电设备送来检测。','新的检修船出港，机修厂也开始带风电学徒。'];
 const northStage=p=>!p?'预留地块':p.phase===5?'扩建中':p.phase===4?p.applied===1?'全面投用':'一期投用':['等待拨款','地基施工','搭建主体','设备进场'][p.phase];
 const clip=(v,l=0,h=1)=>Math.min(h,Math.max(l,v)),num=x=>Math.round(x).toLocaleString('zh-CN');
 // A parcel retains its history across years. Stages are visual proxies, never fed back into decisions.
 const buildLabel=['空地','打地基','搭钢架','封顶装修','投入使用','停工','闲置','翻修'];
 const oldLabel=['原有街坊','搬迁围挡','拆除旧房','清理地块','浇筑地基','主体施工','封顶装修','交付使用'];
 // Scheme B. These are display values only. Keep the two previous observations
 // for both rolling means, with neutral opening values before January 2027.
 function market(city,previous){
  const value=city.retail/14000;
  // Detailed runs retain the sector accounts. Compact demos retain just this profit.
  const profit=city.sectors?.[4]?.[3]??city.retailProfit;
  const index=profit==null?value:.8*value+.2*profit/5670;
  const flow=clip(city.pop/10000*(1-.021*(city.u-5)),.1,1.3);
  const mean=(index+(previous?.index??1)+(previous?.prevIndex??1))/3;
  const traffic=(flow+(previous?.flow??1)+(previous?.prevFlow??1))/3;
  const target=7+(mean-1)*(mean<1?12:7),last=previous?.doors??7;
  const doors=clip(last+(target-last>=.6?1:last-target>=.6?-1:0),1,10);
  return {index,flow,mean,doors,prevIndex:previous?.index??1,prevFlow:previous?.flow??1,
   walkers:Math.round(12*flow),stalls:Math.round(clip(4*flow**2,0,6)),
   lateShop:Math.round(doors*Math.min(1,.8*flow**1.5)),
   worn:Math.floor(doors*clip(1.3*(.85-traffic),0,.65))}
 }
 // Spoken observations use only the completed snapshots on the two sides
 // of this year. Shop types are local colour, never extra simulation draws.
 const trades=['花店','文具店','面包店','茶铺','水果店','书店','早餐店','点心店','小吃店','鲜鱼店'];
 function streetTalk(d,p){
  if(!p||d.opening||d.walkers<1||!d.market||!p.market)return null;
  let kind,line;
  const say=(key,...lines)=>{kind=key;line=lines[d.year%lines.length]};
  if(d.shops<p.shops)
   say('closed','上回还在这儿买东西呢。','常去的店关门了。','咦，这家也不做了？');
  else if(d.shops>p.shops){
   const store=trades[(d.shops*3+Math.floor(d.year/3))%trades.length];
   say('opened','新开了一家'+store+'！','这儿新开了家'+store+'。');
  }else if(d.walkers>=13&&d.walkers>p.walkers)
   say('busy','今天街上人好多啊！','今天这条街真热闹！');
  else if(d.walkers<=8&&d.walkers<p.walkers)
   say('quiet','今天街上好冷清啊。','这条街以前人可多了。');
  else if(d.stalls>p.stalls)
   say('moreStalls','路边又多了个摊儿！','摆摊的人多起来了。');
  else if(d.stalls<p.stalls)
   say('fewerStalls',...(d.stalls?['今天出摊的少了。','咦，少了张熟面孔。']:['今天一个摊儿都没有。']));
  else if(d.lateShop>p.lateShop)
   say('later','晚上还能多逛一家。','开到晚上的店多了。');
  else if(d.lateShop<p.lateShop)
   say('earlier','有家店打烊早了。','得赶在天黑前来买了。');
  else if(d.walkers>p.walkers)
   say('up','逛街的人多起来了。');
  else if(d.walkers<p.walkers)
   say('down','逛街的人比上次少了。');
  else if(d.walkers>=13)
   say('busy','今天街上人好多啊！','钟楼底下都是人！','借过，借过！');
  else if(d.walkers<=8)
   say('quiet','今天街上好安静。','逛了一圈，也没碰上几个人。','钟楼下都没几个人。');
  else return null;
  return {kind,line,who:'行人',zone:3}
 }
 function streetLine(d){
  return '十间铺面有 '+d.shops+' 家在营，其中 '+d.lateShop+' 家营业到晚上。'+
   (d.stalls?'街边有 '+d.stalls+' 个摊位。':'街边没有出摊。')+
   (d.worn?'有 '+d.worn+' 家的外墙已经褪色。':'')
 }
 function evolve(d,p){
  const u=d.metro,m=p?.metro,old=p?.blocks28||{},pkg=old.industry||[4,0,0,0];
  const high=Math.max(old.high||23000,u.industry),busy=Math.max(old.busy||88,d.cargo);
  const target=clip(Math.floor((u.pop-10040)/280)+1,0,4);
  const can=d.q>.50&&d.credit<.62&&u.works>1050&&!d.stage;
  const under=d.vital<.56||u.pop<9735&&u.pop<m?.pop;
  const boom=d.vital>.78&&u.pop>=10000;
  const decline=under?(old.decline||0)+1:Math.max(0,(old.decline||0)-1);
  const move=(v,t)=>v+Math.sign(t-v);
  const aged=(v,trigger,halt=false)=>v>0?Math.min(7,v+ +!halt):+trigger;
  const west=aged(old.west||0,!!d.land);
  const homes=(old.homes||[0,0,0,0]).map((v,i)=>aged(v,can&&target>i,!!v&&v<6&&!can));
  const renew=(old.renew||[0,0,0]).map((v,i)=>aged(v,can&&u.pop>10200+355*i&&boom,!!v&&v<6&&!can));
  // These are representative visible lots, not estimates of the city's vacancy rate.
  const empty=move(old.empty||0,clip(Math.round((.85-d.vital)*7.5),0,5));
  const shops=d.market=market(u,p?.market),doors=shops.doors;
  const shut=Array.from({length:10},(_,i)=>i>=doors?Math.min(7,1+(old.shut?.[i]||0)):0);
  const weakness=d.closed||u.industry<high*.86||u.u>16&&u.industry<high*.965||d.cargo<busy*.79&&d.cargo<135;
  const bad=weakness?(old.bad||0)+1:Math.max(0,(old.bad||0)-1);
  const idle=d.closed?4:bad>=2?Math.min(3,1+Math.floor((bad-2)/3)):0;
  let rank=0;
  const industry=pkg.map((v,i)=>{
    const permit=can&&!d.closed&&(i===1?d.sheds>=1||u.industry>25100:i===2?u.industry>28700||d.cargo>133:u.industry>34800&&d.cargo>135);
    if(!v)return +(permit&&pkg[i-1]>=2&&bad===0);
    if(v<=3)return can&&!weakness?v+1:v;
    const stop=rank++<idle;
    if(v===4)return stop?5:4;
    if(v===5)return stop?6:4;
    if(v===6)return !stop&&bad===0&&can&&d.cargo>busy*.88?7:6;
    return stop?6:4
  });
  const a=d.blocks28={homes,renew,west,industry,empty,decline,doors,shut,high,busy,bad};
  d.shops=doors;d.stalls=shops.stalls;d.walkers=shops.walkers;
  d.lateShop=shops.lateShop;d.worn=shops.worn;d.foot=clip(.70*shops.flow);
  d.sheds=industry.filter(v=>v>=4).length-1;
  d.towers=renew.filter(v=>v===7).length;
  d.works28=[];
  if(!p)return;
  const stamp=(z,title,line,score,key)=>d.works28.push({z,title,line,kind:'北汐晚报',weight:score,score,key});
  if(west!==old.west){
   const residential=d.land===1||d.land===2;
   if(west===1)stamp(2,'西岸旧仓围了起来',residential?'仓库将改建成住宅。工人先搬走存货，腾出施工场地。':'港口公司接手旧仓。新库房动工前，先得清理旧设备。',129,'west');
   if(west===2)stamp(2,'旧仓库拆了一半','工人正在拆屋顶，靠海的那面墙还在。',77,'west');
   if(west===4)stamp(2,'西岸打下第一排地基',residential?'原来堆货的地方，将来会有人家住进来。':'新库房开工，卡车暂时得绕行。',77,'west');
   if(west===7)stamp(2,residential?'西岸的新房交付了':'西岸新仓开始收货',residential?'从围起旧仓到交钥匙，这片地换了模样。':'新库房投入使用。北汐港今年运了 '+num(d.cargo)+' 万吨货。',86,'west')
  }
  for(const [i,v] of homes.entries())if(v!==old.homes[i]){
   if(v===1)stamp(14,'北坡新区开工了','常住人口增加，挖掘机开到山脚下，工人开始平整土地。',84,'new');
   if(v===4)stamp(14,'新区开始浇筑地基','地下管线已经铺好，钢筋网绑好后就能浇混凝土了。',77,'new');
   if(v===7)stamp(14,'新区又有住户搬进来','新公寓交付了。北汐现在有 '+num(u.pop)+' 位居民。',103,'new');
  }
  for(const [i,v] of renew.entries())if(v!==old.renew[i]){
   if(v===2)stamp(6,'老街开始拆迁','路口竖起了围挡。工人从屋顶开始，一层层拆旧房。',90,'renew');
   if(v===7)stamp(6,'老街的新公寓交房了','原先低矮的旧房换成了公寓，楼下又有人走动了。',99,'renew')
  }
  if(empty>old.empty&&empty>=2)stamp(6,'老街的空房多了','北汐现在有 '+num(u.pop)+' 位居民。入夜后，整栋楼只有几扇窗户亮着灯。',114,'vacant');
  if(doors<old.doors&&doors<=4)stamp(3,'钟楼下又有店铺歇业','近几年零售生意持续走弱。'+streetLine(d),109,'shut');
  for(const [i,v] of industry.entries())if(v!==pkg[i]){
   if(v===1)stamp(8,'产业园开始扩建','新厂房先打地基。等钢架和屋顶装好，才轮到设备进场。',80,'mill');
   if(v===4)stamp(8,pkg[i]===3?'新厂房开始投产':'厂房重新开工',pkg[i]===3?'工人拆掉脚手架，第一批货车开进了园区。':'停着的生产线又开了，厂门前重新排起了货车。',102,'mill');
   if(v===5)stamp(8,'产业园里有车间停工了','厂门关了，装卸区的货车也少了。',105,'pause');
   if(v===6)stamp(8,'停工的厂房荒了','原先装货的空地长出了杂草，锈迹爬上了厂房的屋顶。',146,'derelict')
  }
 }
 function stage(d,id){
  const i=nZones.indexOf(id);if(i>=0&&(i!==1||d.metro?.north?.projects?.some(p=>p.id===1)))return northStage(d.metro?.north?.projects.find(p=>p.id===i));
  const a=d.blocks28;
  if(id===2)return a.west===0?'西岸旧仓':a.west===7?(d.land===3?'新仓启用':'住宅交付'):oldLabel[a.west];
  if(id===3)return a.doors+' 家在营 · '+(10-a.doors)+' 间空置';
  if(id===8){
   const site=a.industry.find(v=>v===6)||a.industry.find(v=>v===5||v===7)||a.industry.find(v=>v>0&&v<4);
   return a.industry.filter(v=>v===4).length+' 座生产中'+(site?' · '+(site===6?'厂房废弃':buildLabel[site]):'');
  }
  if(id===14||id===6){
   const zones=id===14?a.homes:a.renew,work=zones.find(v=>v>0&&v<7),built=zones.filter(v=>v===7).length;
   if(work)return id===14?['','平整土地','开挖','铺设管线','打地基','主体施工','封顶装修'][work]:oldLabel[work];
   if(id===6&&a.empty)return '部分住宅空置';
   return built?built+' 片公寓交付':id===6?'老街住宅':'待开发'
  }
  return ''
 }
 // Keep the full annual record; automatic playback only visits selected moments after 2038.
 function edit(seq){
  if(seq.length<=13)return [];
  const shots=[],fam=[],city=[],taken=new Set(),used=new Set();
  for(let i=13;i<seq.length;i++){
   const d=seq[i],p=seq[i-1];
   const push=t=>city.push({...t,i});
   for(const a of d.families||[])if(!a.reviewOnly)fam.push({...a,i});
   for(const t of d.works28)if(t.weight>=90)push(t);
   for(const s of d.stories){
    if(d.works28.some(q=>q.title===s.title)||s.kind==='年终特刊'||s.kind==='林家的消息'||s.weight<85)continue;
    if(s.z!==3||s.weight<90)push({...s,key:'news'+s.z});
   }
   if(d.jobs<1000&&p.jobs>=1000)push({z:7,title:'港区岗位跌破一千个',line:'码头今年运了 '+num(d.cargo)+' 万吨货，港区还剩 '+num(d.jobs)+' 个岗位。',score:119,key:'jobs'});
   if(d.metro.u>=20&&p.metro.u<20)push({z:3,title:'失业率升到了两成',line:'码头今年运了 '+num(d.cargo)+' 万吨货，城里每五个想工作的人里，就有一个没找到工作。',score:135,key:'unemployment'});
   if(d.metro.pop>=11000&&p.metro.pop<11000)push({z:14,title:'北汐多了一千位居民',line:'开局时住在这里的有一万人。如今，新房一直盖到山脚下。',score:113,key:'pop'});
   if(d.cargo>=175&&p.cargo<175)push({z:0,title:'年货运量接近开局的两倍',line:'一年运了 '+num(d.cargo)+' 万吨货。港区现在有 '+num(d.jobs)+' 个岗位。',score:105,key:'cargo'});
  }
  const add=s=>{
   if(!s||taken.has(s.i)||shots.length>=10)return false;
   taken.add(s.i);used.add(s.key);shots.push(s);return true
  };
  const last=seq.length-1,wrap=seq[last].stories.find(s=>s.kind==='年终特刊')||seq[last].stories[0];
  add({...wrap,i:last,key:'end'});
  const order=(a,b)=>b.score-a.score||a.i-b.i;
  fam.sort(order);
  // Reserve a distinct moment per family, then protect one-way moves and returns.
  for(const j of [1,2,0])add(fam.find(s=>s.j===j&&!taken.has(s.i)));
  for(const q of city.filter(e=>e.north&&e.score>=200).sort(order))if(!used.has(q.key))add(q);
  for(const q of fam)if(q.north&&shots.length<8&&!used.has(q.key))add(q);
  for(const s of fam)if(s.score>=150&&!used.has(s.key)&&shots.length<7)add(s);
  // Keep the original editorial spacing for cross-harbour moves even
  // though the camera now visits the family's home instead of the pier.
  const topic=s=>s.key==='leave'||s.key==='back'?9:s.z;
  function choose(list,limit,filter){
   for(let n=0;n<limit&&shots.length<10;n++){
    const rank=a=>a.score+Math.min(4,...shots.map(x=>Math.abs(x.i-a.i)))*8-(shots.some(x=>topic(x)===topic(a))?18:0)-(used.has(a.key)?40:0);
    const best=list.filter(s=>!taken.has(s.i)&&filter(s)).sort((a,b)=>rank(b)-rank(a))[0];
    if(!add(best))break
   }
  }
  choose(city,4,s=>!used.has(s.key));
  choose(fam,2,s=>s.score>=100&&!used.has(s.key)&&shots.filter(x=>x.j===s.j).length<2);
  choose(city,1,s=>s.score>=100&&!used.has(s.key)&&!shots.some(a=>topic(a)===topic(s)));
  shots.sort((a,b)=>a.i-b.i);
  shots.forEach((s,j)=>{seq[s.i].cut={kind:'北汐晚报',...s,no:j+1,of:shots.length}});
  return shots.map(x=>x.i)
 }
 function make(raw){
  const seq=[];let towers=0,mod=false,campus=false,link=false,park=false,posts=[];
  for(const entry of [CityState91.start(),...raw]){
   const d=CityState91.view(entry),m=d.metro||{pop:10000,u:5,retail:14000,ai:0,industry:23000,employed:5000,works:1400},p=seq.at(-1);
   const elapsed=d.opening?0:d.year-2026;
   const stress=clip((m.u-5)/19),strength=clip((m.pop-9650)/900);
   const vital=clip(.94+(m.pop-10000)/1750-.49*stress+.08*(d.spend-100)/20,.19,1);
   if(m.pop>10050&&d.credit<.62)towers=Math.max(towers,clip(1+Math.floor((m.pop-10050)/250),0,6));
   mod||=m.pop>10200&&d.q>.87&&m.works>2300;
   campus||=(d.apprenticeship||d.school)&&elapsed>6&&d.students>=2;
   link||=d.abroad>=12;park||=m.works>3000&&d.q>.86;
   const move=!!(p&&m.away!==p.metro.away&&m.event);
   const busLine=/末班车延|派车接送/.test(d.decision)||!!p?.busLine;
   const ferryLine=/开通跨港通勤船/.test(d.decision)||!!p?.ferryLine;
   const power=/给病房送电/.test(d.decision)||!!p?.power;
   const nightCare=/托儿所开到夜里/.test(d.decision)||!!p?.nightCare;
   const joint=/合建维修厂/.test(d.decision)||!!p?.joint;
   const bridge=clip(Math.round((m.industry/8700)+(d.abroad/3)+strength*3-stress*3),1,14);
   const stacked=clip(Math.round((m.industry-20500)/2750),0,9);
   // The six sample benches are a visual scale, independent of total port payroll.
   // Half a station from outsourced handling, two from port automation and
   // one per twelve points of city adoption. Installed arms stay in the shop.
   const bots=Math.max(p?.bots||0,Math.min(6,Math.floor((m.ai||0)/12+2*(d.ai||0)+(d.repair===-1?.5:0))));
   const b={...d,metro:m,busLine,ferryLine,power,nightCare,joint,bridge,stacked,towers,modernClinic:mod,campus,link,park,vital,
     occ:clip(vital*.9+.04),inTransit:move,leaving:m.away,
     bots,machinists:6-bots,solar:clip((m.ai-7)/70),
     travellers:Math.min(22,(ferryLine?5:0)+Math.ceil(d.abroad*.8)+(move?3:0)),extraBus:d.bus&&d.q>.70?1+Math.floor(strength*1.52):0,
     piles:clip((d.cargo-60)/33,.35,4.1),ferries:1+ +ferryLine+ +(d.abroad>=6)+ +(d.abroad>=13),workers:clip((d.jobs-560)/720),
     cars:Math.round(1+d.foot*12+strength*3),lights:Math.round(d.q*(8+vital*4))};
   evolve(b,p);seq.push(b);
   for(const a of m.north?.projects||[]){
    const old=p?.metro?.north?.projects.find(f=>f.id===a.id);
    if(a.phase===old?.phase&&a.applied===old?.applied)continue;
    const z=nZones[a.id],open=a.phase===4,extend=old?.phase===5&&open;
    const title=nNames[a.id]+(extend?'完成扩建':!old?'获批':northStage(a));
    const line=extend?'新区域开放，原来的一期仍在运行。':open?words[a.id]:!old?['港湾党','新航党'][a.party]+'任内通过了这份建设计划。'+(a.scale<1?'先按四分之一规模试办。':'市里从一般工程中拨出建设费。'):a.phase===5?'一期继续运行，第二期工程开工。':'累计投入 '+num(a.paid)+' 万元。竣工以前还不能对外开放。';
    const weight=open?202:!old?120:95;
    b.works28.unshift({z,title,line,weight,score:weight,key:'north'+a.id,north:true,kind:'北汐晚报'})
   }
   if(p){
    b.stories=news(b,p,seq,posts);
    if(b.year!==2064&&b.works28[0]?.north)b.stories=[b.works28[0],...b.stories.filter(a=>a.z!==b.works28[0].z)].slice(0,2);
    posts.push(b.stories[0].z)
   }
  }
  seq.cuts=edit(seq);return seq
 }
 function news(b,p,seq,recent){
  const y=b.year,m=b.metro,l=p.metro,stories=[],n=seq.length;
  const item=(z,title,line,weight,kind='北汐晚报')=>{
   const less=(z===recent.at(-1)?25:0)+(z===recent.at(-2)?13:0)+(z===recent.at(-3)?7:0);
   stories.push({z,title,line,kind,weight,score:weight-(weight>=90?0:less)})
  };
  const flow=(v,w)=>v>w?'增加':'减少',jobs=b.jobs-p.jobs,units=(x,t)=>' '+num(Math.abs(x))+t;
  const port='全年货运量 '+b.cargo+' 万吨，港区有 '+num(b.jobs)+' 个岗位。';
  const work=jobs?'港区比去年'+(jobs>0?'多了':'少了')+units(jobs,' 个岗位。'):'港区的岗位数和去年一样。';
  const label=b.decision||'',lift=b.robots>p.robots,more=b.cargo>p.cargo;
  const popchange=m.pop-l.pop;
  const ships=b.cargo-p.cargo;
  const traffic=b.abroad-p.abroad;
  const family=(z,t,s,k=115,scene=null)=>{
   item(z,t,s,k,'林家的消息');
   if(y<=2038&&scene){
    const moment=Object.assign(stories.at(-1),{j:1,person:'林川',reviewOnly:true,...scene});
    b.families=[...(b.families||[]),moment]
   }
  };
  if(m.event)family(b.inTransit&&y<=2038?6:9,b.inTransit?(m.away?'这一趟，全家一起过海':'林川一家回来了'):'搬家的事得再等等',m.event,180,b.inTransit?{key:m.away?'leave':'back',address:m.away?'搬往邻港':'搬回北汐'}:null);
  if(b.linBad&&!p.linBad)family(6,'林川办理了个人破产','债务进入重整程序，家里得重新安排日常开销。',153);
  if(b.force&&!p.force)family(6,'林家卖房还债','家里周转不开，林川卖掉了自住房。',137,{key:'sale',address:'卖房周转'});
  if(b.owner&&!p.owner&&y>2038)family(6,seq.slice(0,-1).some(d=>d.owner)?'林家又买房了':'林家买房了','攒下首付后，林川一家搬进了自己的房子。');
  if(!m.away&&!p.metro.away&&/外地检修|邻港外运/.test(m.station)&&!/外地检修|邻港外运/.test(l.station||''))family(9,seq.slice(1,-1).some(v=>/外地检修|邻港外运/.test(v.metro.station))?'林川又去邻港上班了':'林川开始跨港通勤','家还在北汐。每天上班，他得先赶一趟渡船。',97);
  if(b.stage!==p.stage)item(4,['市政府重新接管预算','市财政开始重整','市财政被托管'][b.stage],['市里可以自己安排预算了，削减过的服务还要慢慢恢复。','市里还不上到期的债，银行同意延期，暂时不再借钱。','市里没能按期还债。债主同意少收一部分，预算交给托管组。'][b.stage],118);
  if(b.bankPolicy!==p.bankPolicy&&b.bankPolicy>=0&&!b.failed)item(5,['市政府向银行注资','股东为银行补充资本','外地银行入股'][b.bankPolicy],['市里出资，补充本地银行的资本。','股东承担了这笔出资，银行仍由本地经营。','外地银行成为新股东。'][b.bankPolicy]+'今年有 '+b.late+' 户逾期还款。',96);
  if(b.failed&&!p.failed)item(5,'本地银行被接管','外地银行接手了本地的业务。',118);
  if(b.closed&&!p.closed)item(7,'港口公司重整','原股东手里的股份被清零，机修厂也得另找出路。',130);
  if(b.bus!==p.bus)item(10,b.bus?'夜班公交恢复了':'夜班车提前收班了',b.bus?'诊所门前的站台又亮起了灯。':'市政服务缩减。下夜班的人得另想办法回家。',95);
  if(y===2027&&b.ferryLine)item(9,'跨港通勤船开航了','北汐和邻港共用一批司机。市里付船费，港口公司改造了一半泊位。',155);
  if(y===2027&&b.joint)item(7,'两座港口合办维修厂','两边的老师傅一起检修旧吊机。'+work,155);
  if(y===2027&&b.power)item(10,'病房先通上了电','新病房亮起了灯，码头暂时还靠人手装卸。',155);
  if(y===2027&&b.nightCare)item(10,'托儿所开到夜里了','有了值夜的老师，工人下夜班后也能来接孩子。',155);
  if(y===2027&&b.busLine)item(10,/派车/.test(label)?'港口公司开了接送车':'末班车延到了午夜','码头工人下了夜班，总算有车坐了。'+work,155);
  if(y===2027&&/图纸/.test(label))item(7,'老电工拿到了吊机图纸','本地师傅有机会接手新设备的维修。'+work,155);
  if(y===2027&&/修堤/.test(label))item(12,'旧港开始修堤','老班组回到了码头。'+work,155);
  if(y===2027)item(0,b.auto===0?(/夜里/.test(label)?'无人吊机接了夜班':/高地/.test(label)?'货物转到高处的无人码头':'无人吊机进港'):b.auto===1?'新老吊机一起干活':'老吊机继续开工',jobs<0?'年初港区有 1,000 个岗位。今年少了 '+num(-jobs)+' 个。':port,140);
  if(y===2028){
   if(b.apprenticeship||b.school)item(b.school?1:7,b.school?'技校开放免费实训':'机修厂招收学徒',b.school?'工人可以进实训车间，学着检修自动化设备。':'港口公司办起学徒班，工人可以边学技术边领工资。',121);
   else item(4,b.law===1?'北汐开始发市民分红':b.policy==='trust'?'居民信托接手港企股份':b.policy==='personal'?'港口公司的股份分到了户':b.law===2?'市里入股港口公司':'港口公司获准减税',label?'市长还决定「'+label+'」。'+work:work,119)
  }
  if(y===2030)item(b.train?8:0,b.train?'货运专线通车':b.routeWin>0?'主航线留在北汐':'主航线转去了邻港',port,99);
  if(y===2031)family(/外运|跨港|邻港|对岸/.test(label)?9:/实训|培训|学徒|技校|考证/.test(label)?1:7,/学徒/.test(m.station)?'林川成了带薪学徒':/技校|考证|培训/.test(label)?'林川去学新手艺':'林川换了份差事',m.station==='带薪学徒'?'老师傅带他学修设备。学徒的工资不高，好在每个月都有着落。':(label?'林川决定「'+label+'」。':'')+(m.station==='持证待聘'?'他拿到了证书，还在找工作。':'他现在的工作是'+m.station+'。'),106);
  if(y===2032)item(7,b.union?'工人签下集体合同':'机修厂换了人手',b.union?'以后公司把活包出去，工人能拿到补偿。':(label?'林川选择「'+label+'」。':'')+work,94);
  if(y===2033&&!b.coop&&label)family(/设计|公司|派遣/.test(label)?7:6,label,'林家手头还剩 '+b.linCash+' 万元。'+work,89);
  if(y===2033&&b.coop)family(3,'工友合伙开了修理铺','林川入了股。能不能接到订单，还得等港口公司招标。',115,{key:'shop',repairShop:true});
  if(y===2034)family(6,b.owner?'林家拿到了钥匙':b.linBoard?'林家暂时借住':'林家继续租房',label?'林川选择「'+label+'」。手头还剩 '+b.linCash+' 万元。':'这年年底，林家手头有 '+b.linCash+' 万元。',114,
    b.owner?{key:'home',address:'拿到钥匙',paired:true}:b.linBoard?{key:'move',address:'暂时借住'}:null);
  if(y===2035)item(5,b.loan?'港口公司借到了改造款':'港口公司筹钱改造码头',label?'周砚决定「'+label+'」。'+work:work,92);
  if(y===2036)item(7,b.repair===-1?(/无人装卸/.test(label)?'码头改用外包的无人设备':'装卸交给了外包队'):b.repair===2?'合作社接下港企订单':'港企留下自己的技术班底',work+(b.repair===-1?'今后装卸由外地公司负责。':label?'周砚选择「'+label+'」。':''),121);
  if(y===2037)item(0,b.routeWin===1?'船东签了长约':'船东没有续约',port,102);
  if(y===2038)item(4,'北汐的十二年',m.pop<10000&&b.cargo>88?'港口比十二年前忙，住在城里的人却少了 '+num(10000-m.pop)+' 人。':'从开局的 1,000 个岗位，到现在的 '+num(b.jobs)+' 个。北汐港今年运了 '+num(b.cargo)+' 万吨货。',150,'十二年回望');
  if(y===2064)item(m.pop<10000?3:6,b.cargo>88&&m.pop<10000?'码头更忙，街上人少了':m.pop>10000?'北汐又添了新邻居':'这些年，北汐变了多少？','年货运量从 88 万吨变成 '+b.cargo+' 万吨，人口从一万变成 '+num(m.pop)+' 人。',141,'年终特刊');
  if(b.modernClinic&&!p.modernClinic)item(10,'诊所旁添了一栋新楼','人口增长，市里也有余钱改善社区服务。',88);
  if(b.campus&&!p.campus)item(1,'实训楼扩建了','新来的学员多了，技校要添些实训场地。',87);
  if(b.park&&!p.park)item(12,'海堤边摆起了小摊','市里的建设支出增加了，沿海步道也热闹起来。',86);
  if(b.bots>p.bots)item(7,p.bots?'机修厂又添了机械臂':'机修厂装上了机械臂','六个示意工位中，已有 '+b.bots+' 个改用机械臂。'+work,85);
  if(b.robots>p.robots)item(0,'吊机换成了无人型',port,83);
  if(b.link&&!p.link)item(9,'渡口扩建了候船楼','去对岸上班的街坊多了。渡船停靠时，码头又排起长队。',86);
  if(b.shops!==p.shops)item(3,b.shops>p.shops?'钟楼下有新店开张':'钟楼下有店铺歇业',streetLine(b),79);
  else if(b.stalls!==p.stalls)item(3,b.stalls>p.stalls?'街边的摊位多了':'出来摆摊的人少了',streetLine(b),69);
  else if(b.lateShop!==p.lateShop)item(3,b.lateShop>p.lateShop?'晚上的商街又亮了些':'商街的灯熄得早了些',streetLine(b),56);
  if(m.u>=20&&l.u<20)item(3,'失业率升到了两成',b.shops<p.shops?'又有店铺拉下了卷帘门。港区现在还剩 '+num(b.jobs)+' 个岗位。':'这一年，北汐港运了 '+b.cargo+' 万吨货。港区现在有 '+num(b.jobs)+' 个岗位。',96);
  if(Math.abs(traffic)>=2)item(9,traffic>0?'早班船上的人多了':'渡口的队伍短了些','这一带有 '+b.abroad+' 户到外地工作。',clip(49+Math.abs(traffic)*5,50,82));
  if(b.students!==p.students)item(1,b.students>p.students?'技校又多了些新面孔':'来学技术的人少了些','这一带有 '+b.students+' 户参加培训。',50);
  if(b.level!==p.level&&!b.failed)item(5,['银行恢复正常放贷','银行从严审核贷款','银行下调贷款额度'][b.level],['银行按正常条件放贷了。','买房或扩厂前，银行会更仔细地核对还款能力。','同样的收入和抵押物，能借到的钱比以前少了。'][b.level]+'今年有 '+b.late+' 户逾期还款。',71);
  if(Math.abs(ships)>=2)item(13,more?'货船装得更满了':'外港的货少了些','这一年，北汐港比上年'+(more?'多':'少')+'运了'+units(ships,' 万吨货。'),clip(42+Math.abs(ships)*2,45,79));
  if(Math.abs(jobs)>3)item(7,jobs>0?'港区又在招工':'港区缩减了用工',work+'全市失业率 '+m.u.toFixed(1)+'%。',clip(38+Math.abs(jobs)*.44,42,73));
  if(popchange)item(6,popchange>0?'北汐又添了新住户':'有些窗户没再亮起来','这一年，北汐的常住人口'+flow(m.pop,l.pop)+'了'+units(popchange,' 人。'),clip(35+Math.abs(popchange)*.27,37,77));
  if(Math.abs(b.bridge-p.bridge)>=2||b.bridge!==p.bridge&&Math.abs(traffic)>=2)item(11,b.bridge>p.bridge?'跨海大桥又忙起来了':'过桥的车少了些','这片街区有 '+b.abroad+' 户在外地工作。全市有 '+num(m.employed)+' 人就业。',b.bridge!==p.bridge&&Math.abs(traffic)>2?78:60);
  if(b.stacked!==p.stacked&&Math.abs(m.industry-l.industry)>700)item(8,b.stacked>p.stacked?'仓库外的货箱又多了些':'仓库外的货箱少了些','全市工业增加值比去年'+flow(m.industry,l.industry)+'了 '+(Math.abs(m.industry/l.industry-1)*100).toFixed(1)+'%。',70);
  if(m.pop<9800&&Math.floor(m.pop/100)!==Math.floor(l.pop/100)&&popchange<0)item(6,'住在老街的人少了','北汐今年少了 '+num(-popchange)+' 位居民，空着的房子越来越多。',84);
  if(Math.abs(m.industry-l.industry)>1100)item(8,m.industry>l.industry?'工厂忙着赶货':'工厂的产出回落','制造业增加值比去年'+flow(m.industry,l.industry)+'了 '+(Math.abs(m.industry/l.industry-1)*100).toFixed(1)+'%。',58);
  if(!stories.length)item(3,'钟楼下又过了一年',port,1);
  for(const q of b.works28)if(!stories.some(s=>s.title===q.title))item(q.z,q.title,q.line,q.score);
  stories.sort((a,b)=>b.score-a.score);
  const a=stories[0],x=stories.find(t=>t.z!==a.z&&t.weight>=55&&t.z!==recent.at(-1));
  if(y===2064)return [stories.find(s=>s.kind==='年终特刊')||a];
  if(y===2038&&x)return [x,a];
  return x?[a,x]:[a]
 }
 function local(d,p,z){
  const k=d.blocks28,c=d.metro,kind='街区走访';
  const site=(title,line)=>({kind,z,title,line});
  const nid=nZones.indexOf(z),proj=c.north?.projects.find(p=>p.id===nid);
  if(proj)return {north:true,...site(nNames[nid]+' · '+northStage(proj),proj.phase>=4?'开业于 '+proj.open+' 年。'+(proj.hires?'这一届有 '+proj.hires+' 位年轻人在这里工作。':'')+'今年完成了 '+num(proj.delivered)+' 万元外来订单。':'工程累计支出 '+num(proj.paid)+' 万元。')};
  if(nid>=0&&nid!==1)return site(nNames[nid]+'预留区',nid===4?'港外的水面还没有风机。':'北岭的林地还在。要看以后的产业和市政预算。');
  if(z===3)return site('全市 '+num(c.pop)+' 人，失业率 '+c.u.toFixed(1)+'%',streetLine(d));
  const now=d.works28.find(s=>s.z===z)||d.stories.find(s=>s.z===z);
  if(now)return now;
  const pop='全市有 '+num(c.pop)+' 位居民，'+(c.pop===p.metro.pop?'和年初一样多。':'比年初'+(c.pop>p.metro.pop?'多':'少')+'了 '+num(Math.abs(c.pop-p.metro.pop))+' 人。');
  const port='北汐港今年运了 '+num(d.cargo)+' 万吨货。港区和配套行业一共有 '+num(d.jobs)+' 个岗位。';
  const commute='这一带有 '+d.abroad+' 户人家去外地上班。';
  const debt='市里'+['能自行安排预算。','正在和债主商量延期还款。','的预算由托管组安排。'][d.stage];
  if(z===14||z===6){
   const parcels=z===14?k.homes:k.renew,i=parcels.findIndex(v=>v>0&&v<7),live=parcels.filter(v=>v===7).length;
   if(i!==-1){
    const same=(z===14?p.blocks28.homes:p.blocks28.renew)[i]===parcels[i];
    const phase=parcels[i],phases=z===14?
     ['','工地上开始平整土地','挖掘机开进了工地','地下管线正在铺设','工人开始浇筑地基','塔吊正在吊装楼板','楼顶封好了，工人忙着装修']:
     ['','旧楼外架起了围挡','拆迁队拆掉了屋顶','清运完碎砖，地块空了出来','新楼开始浇筑地基','新楼一层层往上盖','楼房封顶了，交房还得再等一等'];
    return site(same?'工地暂时停了下来':phases[phase],(live?'已有 '+live+' 片公寓交付。':'')+pop)
   }
   if(z===14)return site(live?'山脚下有了新住户':'山脚下还是一片树林',pop);
   return site(k.empty?'有些房子一直空着':live?'新公寓里住进了人':'北坡的老房子还在',pop)
  }
  if(z===2){
    const residential=d.land===1||d.land===2;
    return site(['靠海的旧仓库','工人开始搬走存货','旧仓库拆了一半','工地上的碎砖正在清走','工人开始打地基','钢架一层层竖了起来','屋顶已经封好',residential?'从仓库到住宅':'新仓库已经启用'][k.west],residential?pop:port)
  }
  if(z===8){
    const operating=k.industry.filter(q=>q===4).length,idle=k.industry.filter(q=>q===6).length,stage=k.industry.find(q=>q>0&&q<4);
    return site(idle?'有 '+idle+' 座厂房已经荒废':stage?['','新厂房正在打地基','新厂房搭起了钢架','工人正在安装屋顶'][stage]:k.industry.includes(5)?'厂门暂时关了':k.industry.includes(7)?'旧厂正在翻修':'园区里有 '+operating+' 座厂房在生产','今年全市工业增加值'+(Math.round(c.industry)===Math.round(p.metro.industry)?'与去年持平。':'比去年'+(c.industry>p.metro.industry?'高':'低')+'了 '+(Math.abs(c.industry/p.metro.industry-1)*100).toFixed(1)+'%。')+'港区有 '+num(d.jobs)+' 个岗位。')
  }
  if(z===1)return site(d.campus?'实训楼已经扩建':d.school?'技校开了免费班':'北汐技校','这一带今年有 '+d.students+' 户人家参加培训。'+(d.apprenticeship?'港口公司也办起了学徒班。':''));
  if(z===5)return site(d.failed?'本地银行已被接管':d.credit>.45?'银行放贷更谨慎了':'银行街的这一年',debt+'城里一套小户型约 '+Number(d.home).toFixed(1)+' 万元。');
  if(z===7)return site(d.closed?'港口公司已重整':d.bots?'车间装上了机械臂':'机修厂的工人',port);
  if(z===4)return site(['市里的日常开支','市财政正在重整','市财政交由托管组管理'][d.stage],debt+(d.bus?'夜班公交仍在运行。':'夜班公交提前收班了。'));
  if(z===9)return site(d.link?'渡口有了新候船楼':'渡口的通勤客',commute+(c.away?'林川一家现在住在邻港。':'林川一家仍住在北汐。'));
  if(z===10)return site(d.modernClinic?'诊所有了新楼':'社区诊所门前',d.bus?'下了夜班，还能赶上公交车。'+pop:'末班车提前了，下夜班得另想办法。'+pop);
  if(z===11)return site('来往两岸的车辆',commute+'全市有 '+num(c.employed)+' 人在工作。');
  if(z===12)return site(d.park?'海边多了几个摊位':'海堤边的步道',pop);
  if(z===0)return site('吊机与码头工人',port);
  if(z===13)return site('进出外港的船',port);
  return null
 }
 return {make,sites,stage,local,market,streetLine,streetTalk}
})();
if(typeof module!=='undefined')module.exports=Lives27;
