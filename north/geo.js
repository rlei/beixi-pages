'use strict';
// Single view model for the live game and its archive. Never consume a game random draw.
const CityState91=(()=>{
 const sat=x=>Math.min(1,Math.max(0,x)), round=Math.round;
 const empty={jobs:1000,cap:100,cargo:88,demand:88,pop:100,spend:100,home:54,bank:520,fund:950,
  serviceQuality:92,bankrupt:0,ai:0,credit:.12,bus:true,stage:0,foreign:false,failed:false,late:0,listed:0,
  level:0,sales:0,abroad:0,students:0,board:0,land:0,train:false,channel:false,road:false,school:false,
  apprenticeship:false,coop:false,repair:0,auto:-1,union:false,route:false,dispatch:false,nightShift:false,
  routeWin:0,publicStake:0,loan:0,closed:false,craneBoat:false,law:-1,bankPolicy:-1,invest:0,owner:false,dividend:0,force:false,linBoard:false,linCash:4,linBad:false,unexpected:0,sold:0};
 function town(k,h){
  return {serviceQuality:k.quality,credit:k.credit,bus:k.quality>=77,stage:k.stage,foreign:k.foreign,failed:!!k.failed,
   bankrupt:h?.cases??k.cases??0,late:h?.late??k.late??0,listed:k.listed||0,sales:h?.sales??k.sale??0,bankPolicy:k.policy,level:k.level};
 }
 function read(s,year,title){
  const k=s.civic,e=s.eco,q=s.track,p=s.promises||[],wg=s.ward||[],finished=q.length;
  const auto=s.auto<0?0:[.38,.22,.07][s.auto];
  return {...empty,year,jobs:s.jobs,cap:s.cap,cargo:e.cargo,demand:e.local+e.region+e.world,
   metro:e.support25?.city26,pop:e.pop,spend:e.spend,home:e.home,bank:s.bank,fund:s.fund,...town(k,s.pending9),
   ai:auto,auto:s.auto,school:!!s.training,apprenticeship:!!s.apprentice,land:({housing:1,market:2,yard:3})[q[2]]||0,
   road:p.includes('road'),train:q[3]==='rail'&&!/航道|接通新线/.test(title),channel:q[3]==='rail'&&/航道|接通新线/.test(title),
   route:q[4]==='away'||q[5]==='route',union:s.union,coop:s.coop,repair:q[9]==='out'?-1:q[9]==='in'?1:q[9]?2:0,
   dispatch:p.includes('upgrade'),nightShift:q[10]==='hire',craneBoat:q[10]==='rentgear'&&year===2037,
   routeWin:finished>=11?(s.renew?1:-1):finished>=4?(s.contract?1:-1):0,publicStake:e.publicShare||0,
   loan:s.debt,owner:!!s.lin?.owner,linCash:s.cash,linBoard:!!s.lin?.board,linBad:!!s.lin?.bad,force:!!s.lin?.sale,law:s.law,invest:e.reinvest||0,dividend:e.per||0,
   students:wg.filter(w=>w.offer===year).length,abroad:wg.filter(w=>w.who.startsWith('跨港')).length,
   board:wg.filter(w=>w.f?.board).length};
 }
 function grow(a,b){
  // Stock is persistent. Activity, vacancy and maintenance can move in either direction.
  const housing=+(b.pop>=102&&b.credit<.54)+ +(b.pop>=106&&b.spend>104&&b.credit<.42)+ +(b.pop>=111&&b.home>53&&b.credit<.33);
  const stores=+(b.cap>=115||b.cargo>=104)+ +(b.cap>=142||b.cargo>=128)+ +(b.cap>=171||b.cargo>=154);
  return {...b,sold:b.force?b.year:a?.sold||0,blocks:Math.max(a?.blocks||0,housing),sheds:Math.max(a?.sheds||0,stores),
   cranes:Math.max(a?.cranes||2,2+ +(b.cap>=115)+ +(b.cap>=149)+ +(b.cap>=178)),
   high:Math.max(a?.high||0,+(b.bank>=800&&b.credit<.45)+ +(b.bank>1520&&b.invest>5)),
   dock:Math.max(a?.dock||0,+(b.cap>=125)+ +(b.cap>=154)),peak:Math.max(a?.peak||0,b.cargo)};
 }
 function start(){return grow(null,{...empty,year:2027,opening:true})}
 // Only retain events known in the selected replay. No extra simulation draws.
 function families(seq,t,h){
  const years=new Map(seq.map(s=>[s.year,s]));
  const add=(y,j,z,title,line,score,key,context={})=>{
   const at=years.get(y);
   if(!at||y<=2038)return;
   (at.families??=[]).push({j,z,title,line,score,kind:['沈家','林家','周家'][j],key,...context});
  };
  let before={zStake:h.s.share,emp:h.B?.staffLog?.filter(a=>a.y<=2038).at(-1)?.after??t.hist[0]?.emp??0,linStake:0,zDefault:false,firmFailure:false,linDefault:h.s.lin?.bad,linOwner:h.s.lin?.owner};
  for(const a of t.hist){
   const y=a.y,m=a.support25?.city26;
   if(m?.event&&!!m.away!==!!before.support25?.city26?.away)add(y,1,6,m.away?'林家搬去了邻港':'林川一家回来了',m.event,192,m.away?'leave':'back',{person:'林川',address:m.away?'搬往邻港':'搬回北汐'});
   if(a.linDefault&&!before.linDefault)add(y,1,5,'林川办理了个人破产','林家已经还不上债，银行开始清理这笔欠款。',171,'broke');
   if(a.sale&&!before.sale)add(y,1,6,'林家卖了房','手头的钱不够还债，林家只好卖房周转。',153,'sale',{person:'林川',address:'卖房周转'});
   if(a.linOwner&&!before.linOwner)add(y,1,6,'林家有了自己的房子',a.mortgage>0?'林川一家搬进了新家，以后每个月都得还房贷。':'买下房子后，家里不必再等下一张续租通知。',143,'home',{person:'林川',address:a.mortgage>0?'贷款买房':'全款买房'});
   if(a.linStake>=6&&before.linStake<6)add(y,1,5,'林川成了港企大股东','林家手里的港企股份已经达到 '+a.linStake+'%。',183,'stake');
   if(a.zDefault&&!before.zDefault)add(y,2,5,'周砚办理了个人破产','周家的钱已不够还债。港口公司的账和家里的账仍要分开算。',180,'broke');
   if(a.firmFailure&&!before.firmFailure)add(y,2,7,'港口公司重整','周家的原有股份被清零，机修厂也要另找订单。',170,'failure');
   else if(before.zStake>50&&a.zStake<=50)add(y,2,5,'周家失去了绝对控股权','周家在港口公司持股 '+a.zStake+'%。以后表决，得争取其他股东支持。',152,'control');
   if(a.emp>=4&&(before.emp||0)<4)add(y,2,7,'工人有了董事席位','港口公司的员工持股达到董事席位门槛，工人可以派代表进董事会了。',135,'worker');
   before=a;
  }
  for(const k of t.youth?.children||[]){
   const j=k.j,n=['明远','小满','予安'][j],dad=['沈岚','林川','周砚'][j],life=k.years||[];
   if(!n)continue;
   const at=y=>life.find(a=>a.y===y);
   const detail=y=>{
    const f=at(y),job=f?.status||'';
    const continuing=k.firstJob<y&&job===at(y-1)?.status;
    const ongoing=continuing&&{'金融分析':'从事金融分析工作','企业管理':'从事企业管理工作','社区民警':'在社区当民警','机电检修':'在车间做机电检修','外卖和快递配送员':'靠送外卖和快递谋生','出租车司机':'在开出租车'}[job];
    const phrase=ongoing||{'市政府科员':'在市政府当科员','港口物流':'在港口做物流','机电检修':'进了检修车间','企业管理':'做起了管理工作','金融分析':'做起了金融分析','理发师':'在理发店给人剪头发','中学教师':'在中学教书','社区民警':'成了社区民警','在读':'还在读书','读医':'还在读医','待业':'还在找工作','打零工':'靠零活挣生活费','外卖和快递配送员':'开始送外卖和快递','自己做生意':'在经营自己的生意','出租车司机':'开起了出租车'}[job];
    if(phrase)return n+phrase+'。';
    if(/^(在|靠|做|读)/.test(job))return n+job+'。';
    return job?n+'的工作是'+job+'。':'';
   };
   const workplace=v=>/大学讲师|科研助理/.test(v)?15:/航电|精密检测/.test(v)?17:/青训|赛事运营/.test(v)?16:/风机|风电/.test(v)?18:/港|机电|维修|电工|设备|自动化|工程师/.test(v)?7:/医|护/.test(v)?10:/教师/.test(v)?1:/政府|民警|公务|公共部门/.test(v)?4:/银行|金融|律师|董事|企业管理/.test(v)?5:3;
   const yr=k.intake24||2052;
   for(const a of k.nCareer||[])add(a.year,j,workplace(a.label),n+'成了'+a.label,(k.nProgram?'当年学的是'+k.nProgram+'。':'')+detail(a.year),188,'northKid'+j,{person:n,role:a.label,north:true});
   if(k.nCampus==='北汐大学')add(yr,j,15,n+'留在北汐读大学',n+'走进了北岭的新校园，读的是'+k.entrance+'。',152,'northSchool'+j,{person:n,north:true});
   if(k.school&&yr<=2064&&k.nCampus!=='北汐大学')add(yr,j,1,n+['','去读职校','上了大学','出国读大学'][k.school],k.subject&&k.subject!=='未升学'?n+'选了'+k.subject+'专业。':n+'收到了录取通知。',89,'study',{person:n,role:k.subject});
   const start=k.firstJob;
   if(start&&at(start)&&!k.nCareer?.some(a=>a.year===start)){
    const role=at(start).status;
    const txt=k.degree&&k.finish<=start&&(!k.adult||k.adult<=start)?['','职校毕业','大学毕业','在国外念完大学'][k.degree]:'';
    add(start,j,workplace(role),n+'有了第一份工作',(txt?txt+'后，':'')+detail(start),103,'job',{person:n,role})
   }
   for(const a of k.notes23||[]){
    if(a.kind!=='ai'||!at(a.y)||a.blocked===a.role)continue;
    const before=at(a.y-1)?.status,next=at(a.y).status;
    if(!before||before===next||!['打零工','外卖和快递配送员','出租车司机','待业','找工作'].includes(next))continue;
    add(a.y,j,3,n+'换了工作','AI 挤掉了原来的工作机会。'+(next==='外卖和快递配送员'?n+'开始送外卖和快递。':next==='出租车司机'?n+'改开出租车。':detail(a.y)),137,'ai');break
   }
   if(k.started)add(k.started,j,3,n+'开始自己做生意',k.started===k.closed?'这门生意没能撑到第二年，'+n+'得另谋出路。':(at(k.started)?.address==='跟父母同住'?n+'还和父母住在一起，省下了房租。':'这一年，'+n+'有了自己的第一笔生意。'),111,'shop',{person:n,shut:k.started===k.closed});
   // Address changes and later closures are available in the annual viewer.
   // They do not consume additional slots in the ten-scene epilogue.
   if(k.closed&&k.started&&k.closed>k.started)add(k.closed,j,3,n+'的小店停业了',n+'从 '+k.started+' 年开始做的生意，在这一年停了下来。',110,'shutShop',{person:n,shut:true,reviewOnly:true});
   for(const [y,v] of k.events||[]){
    const r=at(y),address=r?.address||'',partner=k.wedding&&k.wedding<=y&&k.spouse>=0?['明远','小满','予安'][k.spouse]:'';
    const context={person:n,address,partner,paired:!!r?.married};
    if(v.endsWith('结婚')){
     const stay=address==='夫妻租房'?'婚后，两个人先租了套房子。':address.includes('买房')?
      ((k.events||[]).some(([t,e])=>t===y&&e.includes('买房'))?'这一年，两个人也有了自己的房子。':'婚后，两个人住在'+n+'原先买下的房子里。'):'';
     add(y,j,6,n+'结婚了',(partner?n+'和'+partner+'结婚了。':'')+(stay||'这一年，'+n+'和爱人成了家。'),114,'wedding',context)
    }
    if(v==='第一个孩子出生')add(y,j,10,dad+'当上了'+['奶奶','外公','爷爷'][j],n+'的第一个孩子出生了。'+(at(y)?.address?.includes('租')?'一家人还住在租来的房子里。':''),129,'born',{person:n});
    if(v.includes('买房')){
     const buyers=partner?n+'和'+partner:n;
     const loan=r?.debt>0||v==='贷款买房';
     const desc=loan?'买房的钱有一部分是向银行借的。':v==='全款买房'?'房款一次付清了。':'';
     add(y,j,6,n+(v==='重新买房'?'又有了自己的房子':'买了自己的房子'),buyers+'拿到了新家的钥匙。'+desc,108,'home',{...context,address:v,loan})
    }
    if(v==='卖房后改租')add(y,j,6,n+'卖房后改租',n+'卖掉了原来的房子，搬进了租来的住处。',106,'sale',{...context,reviewOnly:true});
    if(v==='自己租房'||v==='夫妻租房'||v==='跟父母同住'&&at(y-1)?.address&&at(y-1).address!=='在校住宿'){
     const verb=v==='跟父母同住'?'搬回了父母家':v==='夫妻租房'?'和爱人一起租房':'搬出去租房了';
     const line=v==='跟父母同住'?n+'又和父母住到了一起。':v==='夫妻租房'?n+'和爱人搬进了租来的房子。':n+'在外面租了房子，自己过日子。';
     add(y,j,6,n+verb,line,78,'move',{...context,address:v,reviewOnly:true})
    }
   }
   for(const a of life.filter(a=>a.y>=2058&&a.y<=2063)){
    add(a.y,j,workplace(a.status||''),n+'的近况',detail(a.y)||dad+'一家仍在北汐生活。',60,'future',{person:n,role:a.status})
   }
   const end=life.at(-1);
   if(end)add(end.y,j,workplace(end.status||''),n+'的近况',detail(end.y)||dad+'一家又过了一年。',65,'future',{person:n,role:end.status})
  }
 }
 function rows(h,t){
  const seq=[],hist=new Map(),special=h.log.find(l=>l.year===2030)?.title||'';
  const lane=h.log.find(l=>l.year===2029)?.title==='铺设货运专用道';
  // During hearings the ballot is still open; use today's books. After the count the same year is replaced.
  for(const l of h.log)hist.set(l.year,l.s);
  if(h.s.track.length)hist.set(2026+h.s.track.length,h.s);
  for(const [year,s] of hist)seq.push(grow(seq.at(-1),{...read(s,year,special),road:year>=2029&&lane}));
  if(t){
   const f=seq.at(-1);
   for(const v of t.hist){
    const d=v.district;
    seq.push(grow(seq.at(-1),{...f,...town(v.town),year:v.y,tailAI:v.ai,jobs:v.jobs,cap:v.cap,cargo:v.cargo,demand:v.demand,
     metro:v.support25?.city26,pop:v.pop,spend:v.spend,home:v.home,bank:v.firmCash,fund:v.fund,ai:f.ai+(1-f.ai)*v.ai,invest:v.invest,
     board:d.board,abroad:d.abroad,students:d.learning,closed:!!v.firmFailure,loan:v.town.loan,owner:v.linOwner,force:!!v.sale,linCash:v.linCash,linBoard:!!v.linBoard,linBad:!!v.linDefault,unexpected:v.accident,publicStake:v.publicStake,dividend:v.dividend,
     craneBoat:false,nightShift:false,routeWin:v.firmFailure?-1:0}));
   }
  }
  for(const d of seq){d.decision=h.log.find(l=>l.year===d.year&&!l.v)?.title;d.policy=h.z?.row?.law||h.policy}
  // Telescoping differences from the ledger. Tail automation follows the same rounded
  // stock equation as the simulation. Never attribute residual changes to AI.
  let start=0,elections=0,service=0,baseJobs=1000;
  for(const d of seq){
   if(d.year<=2038){
    const same=h.log.filter(l=>l.year===d.year);
    const first=same.find(l=>!l.v);
    if(first&&same.some(l=>l.v))elections+=d.jobs-first.s.jobs;
    service=hist.get(d.year)?.eco?.service||0;
    if(d.year===2027)start=d.jobs-1000-service;
    baseJobs=d.jobs;
   }
   const a=d.tailAI||0,loss=Math.round(430*a),gain=Math.round((d.school||d.apprenticeship?170:85)*a);
   d.payroll={start,service,elections,other:baseJobs-1000-start-elections-service,loss,gain,after:d.jobs-baseJobs+loss-gain};
  }
  if(t)families(seq,t,h);
  return seq;
 }
 function view(b){
  const urban=b.metro, idle=urban?Math.max(-.025,urban.u/100-.05):0;
  const occ=sat(-idle*.63+.79+(b.pop-100)*.018+(b.spend-100)*.004-b.board*.007-b.listed*.012);
  const foot=urban?sat(.68+(urban.pop-10000)/4600+(urban.retail/14000-1)*.52-idle*1.35-b.board*.004-b.bankrupt*.013):sat(.67+(b.spend-100)*.016+(b.jobs-1000)/2200-b.bankrupt*.023-b.board*.004);
  const trade=urban?sat(.71+(urban.pop-10000)/4900+(urban.retail/14000-1)*.65-idle*1.04-b.bankrupt*.011):sat((b.spend-64)/54-b.bankrupt*.016);
  const cargo=sat((b.cargo-25)/146),q=sat((b.serviceQuality-20)/72),workers=sat((b.jobs-530)/750);
  const slots=2+b.dock,berthed=b.cargo>0?Math.min(slots,Math.max(1,Math.ceil(b.cargo/42))):0;
  const waiting=Math.min(3,Math.max(0,Math.ceil((b.demand-b.cap-2)/18)));
  return {...b,occ,trade,foot,q,workers,flow:cargo,berthed,waiting,
   trucks:b.cargo?Math.max(1,round(cargo*11+(b.road?2:0))):0,cars:round(foot*9+occ*4),
   shops:Math.min(10,round(10*trade)),lights:round(12*q),learners:Math.min(12,b.students),
   ferries:1+ +(b.abroad>=6||b.route)+ +(b.abroad>13),
   robots:b.auto<0?0:Math.min(b.cranes,round(b.ai*b.cranes*1.72)+(b.repair===-1?1:0))};
 }
 return {rows,view,start};
})();
function cityRows9(h,t){return CityState91.rows(h,t)}
if(typeof module==='object'){module.exports=cityRows9;Object.assign(module.exports,CityState91)}
