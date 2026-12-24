'use strict';
// Building sections. Use only the selected snapshot and the
// preceding one. The ink on the board and the room below it are one scene.
const Rooms27=(()=>{
 const W=444,H=354,clamp=x=>Math.min(1,Math.max(0,x));
 const money=n=>Math.abs(n)<1&&n!==0?'不足1万':Math.round(Math.abs(n))+'万';
 const cityLaw=d=>d.law<0?'':d.law===1?'市民分红':d.policy==='trust'?'居民信托':d.policy==='personal'?'股份到户':d.law===2?'市府入股':'企业减税';
 const credit=['正常放贷','从严审核','缩减额度'];
 const owners=['市府注资','股东增资','外地入股'];
 const types={1:'技校实训室',4:'市政会议厅',5:'银行营业厅',7:'机修车间',10:'社区诊所'};
 // Homes and shops open only for a matching family story. Conventional
 // street news (demolition, vacancy, crowds) must retain the exterior shot.
 const contextual=zone=>zone===3||zone===6;
 const has=(zone,event)=>Object.hasOwn(types,zone)||(
  event?.z===zone&&event.j!=null&&(zone===6?['wedding','home','sale','move','leave','back'].includes(event.key):
    zone===3&&(['shop','shutShop'].includes(event.key)||event.role==='自己做生意'&&['job','future'].includes(event.key))));
 const iso=(u,v,z=0)=>[188+2*(u-v),115+u+v-z];
 // Paired front/back benches, with a single inspection post outside the six.
 const bays=Array.from({length:6},(_,i)=>[19+Math.floor(i/2)*35,i%2?62:24]);
 const hospital=d=>d?.metro?.north?.projects?.find(a=>a.id===1&&a.phase>=4);
 const placeName=(z,d)=>z===10&&hospital(d)?'北汐综合医院':types[z];
 function district(zone,d,period,p){
  const limited=d.serviceQuality<60,expanded=zone===1?d.campus:!!hospital(d)||d.modernClinic;
  const opened=expanded&&!(zone===1?p.campus:p.modernClinic);
  let head,detail,amount,sub,text,ink=0;
  if(zone===1){
   head=limited?'晚课停开':d.school?'免费实训':d.apprenticeship?'带薪学徒班':opened?'实训楼扩建':'自费进修';
   amount='参训 '+d.students+' 户';sub='机电检修';ink=+limited;
   detail=d.school?'市政府承担学费。':d.apprenticeship?'港口公司给学徒发工资。':'学员自己付学费。';
   text=(limited?'市里削减了开支，技校停了晚课。':detail)+(d.opening?'老师在准备第一堂实训课。':'今年有 '+d.students+' 户街坊参加培训。')+(opened?'实训楼扩建完工，实训室添了设备。':'')
  }else if(zone===10){
   head=limited?'提早停诊':d.serviceQuality<86?'修缮延期':opened?'新楼开诊':'照常开诊';
   amount=d.power?'病房优先供电':d.bus?'夜班公交运行':'末班车提前';sub=opened?'新病房':'留观室';ink=limited?2:+(d.serviceQuality<86);
   detail=limited?'市里削减了开支，诊所提早关门。':d.serviceQuality<86?'医生照常接诊，修缮得再等等。':'社区诊所照常接诊。';
   text=detail+(opened?'新楼启用，诊所添了留观床位。':'')+(d.power?'病房可以优先用电。':d.bus?'下夜班还能在门口坐公交。':'门口的末班车也提早收班。')
   const ward=hospital(d);
   if(ward){
    head=limited?'门诊提早结束':ward.phase===5?'二期在建':hospital(p)?'住院部接诊':'新病区启用';
    sub='综合医院';amount=ward.applied===1?'病区和检验科':'一期病区';
    detail=limited?'门诊缩短了接诊时间，病房仍有人值班。':'社区门诊保留在楼下，楼上是病房和检验科。';
    text=detail+(ward.phase===5?'扩建期间，原病区照常接诊。':d.bus?'夜班护士下班还能赶上公交。':'末班车走得早，夜班护士要另想办法回家。');
   }
  }else{
   head=!d.bots?'人工检修':d.bots===6?'机械臂检修':'人机协作';
   amount='人工 '+d.machinists+' · 机械臂 '+d.bots;sub=d.joint?'两港合办':d.repair===2?'合作社接单':d.repair===-1?'装卸外包':d.apprenticeship?'带薪学徒':'机修车间';
   detail=d.closed?'港口公司经历了重整。':d.repair===2?'合作社接到了维修订单。':d.repair===-1?'码头把装卸交给了外包队。':d.repair===1?'港口公司留住了本地技工。':d.joint?'两座港口合办了机修厂。':d.apprenticeship?'老师傅带着学徒检修设备。':'';
   text=detail+'图中的六个工位'+(!d.bots?'全由工人操作':d.bots===6?'全部改用机械臂':'有 '+d.bots+' 个改用机械臂')+'，另有一名技工巡检。全港有 '+d.jobs+' 个岗位。'
  }
  return {zone,period,bank:false,head,detail,amount,sub,text,ink,limited,expanded,
    bots:d.bots,machinists:d.machinists,students:d.students,power:d.power,
    caption:[period,placeName(zone,d),head,amount].join(' · ')}
 }
 // A family event belongs to this snapshot alone. The edited epilogue may
 // choose one of several people in the same room in the same year.
 function choices(zone,d){
  if(!contextual(zone))return [];
  const selected=d.cut?.z===zone&&has(zone,d.cut)?d.cut:null;
  const list=selected?[selected]:[];
  for(const a of (d.families||[]).filter(a=>has(zone,a)).sort((a,b)=>b.score-a.score)){
   // A recurring work update does not replace the street on ordinary years.
   if(a.key==='future'||a.key==='move'&&a.address==='夫妻租房'&&list.some(b=>b.key==='wedding'&&(b.person===a.person||b.partner===a.person)))continue;
   if(list.some(b=>b.key===a.key&&(b.person===a.person||b.partner===a.person&&a.partner===b.person)))continue;
   if(a.key==='job'&&list.some(b=>b.key==='shop'&&b.j===a.j))continue;
   list.push(a)
  }
  return list
 }
 function at(zone,d){
  if(contextual(zone))return choices(zone,d)[0]||null;
  if(!has(zone))return null;
  if(d.cut?.z===zone&&d.cut.j!=null)return d.cut;
  let pick=null;
  for(const event of d.families||[]){
   if(event.z===zone&&(!pick||event.score>pick.score))pick=event
  }
  return pick
 }
 function read(zone,d,p=d,event=at(zone,d)){
  if(contextual(zone)){
   if(!has(zone,event))return null;
   const {person,key,address,shut,partner}=event,period=d.year+' 年';
   const scene=zone===3?'shop':key==='wedding'?'wedding':key==='home'?'home':'moving';
   const amount=scene==='shop'?(shut?(key==='shop'?'开业当年停业':'停业'):(key==='future'?'营业中':'开张')):
     scene==='wedding'?'新婚':address;
   const place=zone===3?'钟楼商街店铺':'北坡旧里住宅';
   const caption=[period,place,event.title,amount].join(' · ');
   return {zone,event,person,period,scene,partner,amount,head:event.title,detail:event.title,text:event.line,caption,
    sub:event.kind,ink:0,bank:false,departing:['sale','leave'].includes(key),shut:!!shut}
  }
  const base=ordinary(zone,d,p,event);
  if(event?.j==null||event.z!==zone)return base;
  const person=event.person||['明远','小满','予安'][event.j];
  const birth=event.key==='born',job=['job','future'].includes(event.key)||!!(event.north&&event.role),study=event.key==='study';
  const office=job&&(zone===4||zone===5);
  const scene=birth?'nursery':office?'office':'story';
  let head=event.title,amount=event.kind,sub=base.sub;
  if(birth){head=person+'的孩子出生了';amount=event.title;sub='母婴室'}
  else if(job){
   head=person+' · '+(event.role||'工作近况');
   amount=event.key==='job'?'第一份工作':event.kind+'近况';
   if(office)sub=zone===5?'业务室':'市政服务'
  }else if(study){amount=event.role||'入学通知';sub='新生报到'}
  else if(zone===5){head=base.head;amount=base.amount}
  const place=office&&zone===4?'市政厅办公室':birth?(hospital(d)?'综合医院母婴室':'诊所母婴室'):placeName(zone,d);
  const caption=[base.period,place,head,amount].join(' · ');
  return {...base,scene,event,person,head,amount,sub,detail:event.title,text:event.line,caption}
 }
 function ordinary(zone,d,p,event){
  const y=d.year,bank=zone===5,period=y+(d.opening?' 年初':' 年');
  if(zone===1||zone===7||zone===10)return district(zone,d,period,p);
  let head,detail,sub,ink=0,amount,text;
  if(!bank){
   const law=cityLaw(d),stage=['市议会预算','财政重整','预算托管'][d.stage];
   head=d.stage?stage:p.stage?'收回预算权':y===2038?'十二年回顾':law&&y===2028?law:stage;
   if(event?.kind==='十二年回望')head='十二年回顾';
   ink=d.stage||+(d.fund<0);amount=(d.fund<0?'负债 ':'结余 ')+money(d.fund);
   sub=law||'年度预算';
   if(head==='十二年回顾'){amount='岗位 '+Math.round(d.jobs)+' 个';sub='港区就业'}
   detail=d.stage===2?'托管组安排预算':d.stage===1?'债务延期，暂停借款':p.stage?'市政府恢复预算权':law&&y===2028?'本年议题是'+law:'市议会安排预算';
   text=detail+'。市财政'+(d.fund<0?'负债 ':'结余 ')+money(d.fund)+'元。'+(d.bus?'夜班公交仍在运行。':'末班车提前收班了。');
  }else{
   const own=d.failed?'外地接管':d.foreign?'外地入股':owners[d.bankPolicy]||'本地经营';
   ink=d.level||0;
   head=d.failed&&!p.failed?'银行被接管':d.bankPolicy!==p.bankPolicy&&d.bankPolicy>=0?own:credit[d.level]||credit[0];
   amount='逾期 '+(d.late||0)+' 户';sub=own;
   if(y===2035&&d.loan>0&&!(d.failed&&!p.failed)){head='港企贷款';amount='应还本息 '+money(d.loan)}
   if(event?.key==='broke'){head='破产清算';amount=event.j===1?'林家债务':'周家债务'}
   if(event?.key==='control'||event?.key==='stake'){head='股权变动';amount=event.j===1?'林家持股':'周家持股'}
   detail=credit[d.level]||credit[0];
   text=(d.failed?'外地银行已经接管本地业务':d.foreign?'外地银行入股':d.bankPolicy===0?'市政府已向银行注资':d.bankPolicy===1?'银行股东已补充资本':'银行由本地经营')+'，'+['按正常条件放贷','贷款审核更严格','贷款额度下调'][d.level||0]+'。今年有 '+(d.late||0)+' 户逾期还款。';
   if(head==='港企贷款')text='港口公司在 2038 年应还本息 '+money(d.loan)+'元。'+text;
  }
  return {zone,bank,period,head,amount,sub,ink,detail,text,caption:[period,placeName(zone,d),head,amount].join(' · ')}
 }
 // Keep the 2:1 projection of the town. Each room is drawn in local building
 // coordinates, with the two near walls cut down to expose the occupied floor.
 function draw(state,d,night,doc){
  const c=doc.createElement('canvas'),S=2;c.width=W*S;c.height=H*S;
  const g=c.getContext('2d');g.scale(S,S);g.lineJoin='round';
  const {bank,head,amount,sub,ink}=state;
  const A=118,B=86,xy=iso;
  const school=state.zone===1,clinic=state.zone===10,factory=state.zone===7,custom=school||clinic||factory;
  const residence=state.zone===6,store=state.zone===3,wedding=state.scene==='wedding';
  const navy='#193544',deep='#112b3b',cream='#fff0c8',pearl='#fff9e2',gold='#e8ac55',brass='#a86a31',rust='#be5238',sea='#237d79';
  const accent=[sea,'#ba6b29','#a93c35'][ink],pale=['#83d3b6','#ffc058','#ff815d'][ink];
  const wood=factory?'#506b7b':clinic?'#6aaca8':bank?'#486e74':'#a85836',darkwood=bank||factory||clinic?'#294858':'#633731',top=clinic?'#ecf8ec':bank||factory?'#abc5bc':'#d18a53';
  function poly(a,c){g.fillStyle=c;g.beginPath();for(const p of a)g.lineTo(...p);g.closePath();g.fill()}
  function line(a,b,c,width=1){g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
  const flat=(x,y,w,h,z,c)=>poly([xy(x,y,z),xy(x+w,y,z),xy(x+w,y+h,z),xy(x,y+h,z)],c);
  function box(x,y,w,h,z,k,l,r,t){
   const a=xy(x,y+h,z+k),b=xy(x+w,y+h,z+k),e=xy(x+w,y,z+k);
   poly([a,b,xy(x+w,y+h,z),xy(x,y+h,z)],l);
   poly([b,e,xy(x+w,y,z),xy(x+w,y+h,z)],r);
   flat(x,y,w,h,z+k,t)
  }
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function oval(x,y,r,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,Math.PI*2);g.fill()}
  function tag(str,x,y,size,color,limit=220,align='center'){
   g.save();g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';
   g.font='bold '+size+'px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
   g.fillText(str,x,y,limit);g.restore()
  }
  // Coordinates on each wall use ordinary screen x and downward y.
  function wall(left,u,v,z,fn){
   const [x,y]=xy(u,v,z);g.save();g.transform(1,left?-.5:.5,0,1,x,y);fn();g.restore()
  }
  function rail(x,y,w,h,z,k){box(x,y,w,h,z,k,wood,darkwood,top)}
  function stripe(x,y,w,h,z,k){box(x,y,w,h,z,k,gold,brass,cream)}
  function shadow(x,y,w,h){flat(x+.8,y+.8,w+.75,h+.75,.05,'#152c3938')}
  function column(u,v,height){
   box(u-2.5,v-2.5,5,5,0,height,cream,'#bc946b','#fff7db');
   for(let j=0;j<3;j++)box(u-1.6+j*1.35,v+2.42,.39,.2,3,height-6,'#cfb482',brass,cream);
   for(const z of [0,height-3])box(u-3.3,v-3.3,6.6,6.6,z,3,'#e1c08e','#af8057',cream);
   stripe(u-3.5,v-3.5,7,7,height,.9)
  }
  function emblem(x,y){
   oval(x,y-8,4.4,4.4,gold);oval(x,y-8,2,2,navy);
   rect(x-1.5,y-5.8,3,17,gold);rect(x-7,y-3,14,2.4,gold);
   for(const dir of [-1,1]){
    line([x,y+11],[x+dir*9,y+6],gold,3);
    poly([[x+dir*8,y+8],[x+dir*11.5,y+1],[x+dir*4.5,y+4]],gold)
   }
  }
  function windowAt(x){
   function arch(k,c){
    const w=30-2*k;rect(x+k,30,w,42-k,c);
    g.beginPath();g.arc(x+15,30,w/2,Math.PI,2*Math.PI);g.fill()
   }
   arch(0,'#deb67e');arch(2,navy);arch(4,night?'#204760':'#98d7db');
   rect(x+4,52,22,16,night?'#14364c':'#59a4ad');
   for(let i=0;i<3;i++){
    rect(x+4+i*7,48-i*4,7,14+i*4,night?'#152b46':'#74b2c2');
    rect(x+5+i*7,51-i*4,3,4,night?'#ffcd68':'#e1f4dc')
   }
   for(const i of [8,20])rect(x+i,23,2,46,navy);
   for(const i of [31,47,63])rect(x+3,i,24,2.2,navy);
   rect(x-2,70,34,4,'#ffeaca');rect(x,74,30,2,brass)
  }
  function archway(){
   for(const x of [6,41,102,137])windowAt(x);
   rect(76,8,22,70,navy);poly([[76,78],[87,70],[98,78]],'#ffebb9');
   rect(77,14,20,2,gold);emblem(87,43);
   rect(14,79,148,1,'#a96237')
  }
  function vault(){
   // Steel safe-deposit drawers and a circular, riveted strongroom door.
   rect(4,16,162,63,deep);
   for(const x of [6,24,128,146])for(let y=18;y<76;y+=10){
    rect(x,y,16,8,'#739498');rect(x,y,16,1.3,'#bcd5cc');
    rect(x+5,y+3,6,2,'#304b57');rect(x+6,y+3,4,1,gold)
   }
   rect(43,10,82,72,'#203d49');rect(45,12,78,68,'#567179');
   const cx=84,cy=46;
   for(const [r,c] of [[35,navy],[32,'#b0c8be'],[29,'#668b8b'],[26,navy],[23,'#8ba69d'],[19,'#466577']])oval(cx,cy,r,r,c);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,f=r=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r];
    oval(...f(28),1.4,1.4,navy);
    if(!(i%2)){line([cx,cy],f(16),deep,4);line([cx,cy],f(16),cream,2)}
   }
   oval(cx,cy,7,7,navy);oval(cx,cy,5,5,gold);oval(cx-1,cy-1,2.5,2.5,cream);
   rect(56,76,56,13,deep);tag(sub,84,82.5,10,cream,52);
   for(const y of [26,54]){rect(48,y,9,13,deep);rect(48,y+1,8,9,'#bcd6cd')}
  }
  function gear(x,y,r,c,hub){
   g.save();g.translate(x,y);
   for(let j=0;j<10;j++){g.rotate(Math.PI/5);rect(-r*.16,-r,r*.32,r*.36,c)}
   oval(0,0,r*.8,r*.8,c);oval(0,0,r*.51,r*.51,hub);oval(0,0,r*.2,r*.2,c);g.restore()
  }
  function cross(x,y,r,c){rect(x-r,y-r*.34,r*2,r*.68,c);rect(x-r*.34,y-r,r*.68,r*2,c)}
  function clerestory(x,y,w,h){
   rect(x-2,y-2,w+4,h+4,deep);rect(x,y,w,h,night?'#15334c':'#bde6e7');
   rect(x,y+h*.54,w,h*.46,night?'#204859':'#81bcc5');
   for(let j=0;j<4;j++){
    const a=x+j*w/4,b=y+h-7-(j*7%12);
    rect(a,b,w/4,y+h-b,night?'#152b46':'#639ca8');
    rect(a+2,b+2,3.8,3,night?'#ffcd68':'#e1f4dc');
    if(j)rect(a-1,y,2,h,navy)
   }
   rect(x,y+h*.45,w,2,navy);rect(x-3,y+h,w+6,3,cream)
  }
  function sideWall(){
   if(factory){
    rect(2,8,168,75,'#657c80');
    for(let i=8;i<80;i+=9)rect(2,i,167,1,'#758c8e');
    for(const x of [10,62,114])clerestory(x,23,46,34);
    rect(0,10,166,9,deep);rect(0,11,166,6,'#eb963a');rect(0,11,166,1.3,cream);
    for(let i=8;i<164;i+=15)rect(i,13,2,2,brass);
    // Suspended chain hoist and its striped block.
    rect(47,11,24,12,navy);rect(49,13,20,7,gold);
    for(const x of [51,58,65])line([x,20],[x+3,13],deep,3);
    for(const x of [54,62])rect(x,22,2.4,22,deep);
    rect(51,42,18,9,navy);rect(53,43,14,6,'#ffb83b');
    for(const x of [54,60])line([x,49],[x+4,43],deep,3);
    g.strokeStyle=navy;g.lineWidth=3.5;g.beginPath();g.moveTo(60,50);g.lineTo(60,55);g.arc(60,60,5,-Math.PI/2,Math.PI,true);g.stroke();
    rect(74,65,84,17,navy);tag(sub,116,73,11.5,cream,78);
    for(const i of [6,12,18,24,30,36,42,48,54,60])line([i,79],[i+5,68],i%12?deep:gold,5)
   }else if(school){
    for(const x of [10,57])clerestory(x,17,41,46);
    rect(7,68,93,12,navy);tag(state.expanded?'实训楼':'机电实训',54,74,9.5,cream,85);
    rect(104,13,57,65,wood);rect(106,15,53,60,'#4e332b');
    for(let j=0;j<3;j++){
     let y=32+j*19;
     for(let k=0;k<8;k++){
      const n=(j*7+k*3)%5,h=9+n;
      rect(109+k*6,y-h,5,h,[sea,cream,rust,'#6cada9',gold][n]);rect(109+k*6,y-4,5,1.4,'#ffefcc96')
     }
     rect(105,y,55,3,top)
    }
   }else{
    clerestory(10,18,51,43);
    for(const x of [7,54])for(let i=0;i<4;i++)rect(x+3*i,14,3,54,i%2?'#3b948d':'#80c7b1');
    rect(6,12,61,3,cream);
    rect(71,12,91,67,navy);rect(73,14,87,63,'#387577');
    for(let j=0;j<3;j++){
     const y=31+20*j;
     for(let i=0;i<9;i++){
      const x=77+9.1*i,t=(i+j)%3;
      rect(x,y-10,6.6,10,t===2?'#e09549':'#e9f1d8');
      rect(x-1,y-13,8.5,3,t?[sea,'#6dc8bd',rust][t]:gold);
      rect(x,y-7,6.6,3,t===1?rust:'#95cab2')
     }
     rect(73,y,87,3,'#daefe4')
    }
    rect(114,12,3,66,navy);
    rect(8,70,53,14,sea);tag(sub,34,77,10,pearl,48)
   }
  }
  function sign(){
   if(school){
    const green='#174d4a',chalk='#f3f3ce';
    rect(-4,-4,204,70,'#603b2b');rect(-2,-2,200,65,'#d59b60');rect(1,1,194,59,green);
    gear(26,24,17,chalk,green);gear(48,38,12,'#ffc252',green);
    line([13,49],[34,49],chalk,1);line([40,12],[56,12],chalk,1);
    rect(66,8,1,44,'#bfd7c388');
    tag(head,130,19,20,chalk,116);tag(amount,130,43,16.5,'#ffcd71',110);
    rect(-5,60,207,4,top);rect(17,58,17,2,pearl);rect(43,55,21,5,'#7faaa2')
   }else if(clinic){
    rect(-4,-4,204,69,'#2b616f');rect(-2,-2,200,65,'#b7d7ca');rect(1,1,194,59,'#f5fff3');
    cross(28,23,15,'#cb4c45');rect(7,42,43,12,navy);
    rect(55,8,1,44,'#afd4c9');tag(head,125,19,21,state.limited?'#b84434':navy,126);
    tag(amount,125,43,15,sea,125)
   }else{
    rect(-4,-4,204,69,deep);rect(-2,-2,200,65,'#56717a');rect(0,0,196,60,'#142d39');
    for(const x of [5,188])for(const y of [5,52])rect(x,y,3,3,'#86a7a3');
    tag(head,98,15,17,cream,154);
    rect(12,28,81,25,'#265763');rect(98,28,86,25,'#754220');
    tag('人工',36,41,14,'#dcfff6');tag(state.machinists,72,41,22,'#95f2dd');
    tag('机械臂',128,41,14,cream);tag(state.bots,168,41,22,'#ffce5e');
    for(const x of [35,154]){rect(x,62,23,2,navy);rect(x+2,64,19,2,pearl)}
   }
  }
  function bulletin(){
   const baby=state.scene==='nursery',border=baby?'#ad5056':bank?'#215872':sea;
   rect(-4,-4,204,69,navy);rect(-2,-2,200,65,border);rect(1,1,194,59,baby?'#fff5df':'#f5fff1');
   rect(5,5,39,51,baby?'#ffe0ca':'#d7eae0');
   if(baby){
    // Cot pictogram.
    oval(24,22,10,10,'#f1ae76');rect(16,14,9,3,'#663931');
    for(const x of [19,26])rect(x,22,4,1.7,navy);
    rect(10,32,29,12,sea);rect(13,34,23,6,'#76c5b7');
    rect(9,27,3,21,border);rect(37,27,3,21,border)
   }else if(state.scene==='office'){
    rect(21,5,7,9,navy);rect(10,12,29,37,border);rect(12,14,25,33,pearl);
    oval(24,23,6,6,'#dc965b');rect(18,17,12,4,navy);rect(16,30,17,6,navy);
    rect(16,39,17,2,sea);rect(16,43,11,1,brass)
   }else{
    rect(10,20,29,22,brass);rect(11,21,27,19,cream);
    line([11,21],[24,32],rust,1.6);line([24,32],[38,21],rust,1.6);
    rect(22,29,5,5,rust)
   }
   tag(head,120,19,20,navy,139);rect(52,32,136,1,'#b3c9b8');
   tag(amount,120,45,17,border,136)
  }
  function whiteboard(){
   if(residence)return familyWall();
   if(store)return stockWall();
   if(state.scene)return bulletin();
   if(custom)return sign();
   // The board is part of the wall, not a screen-space label.
   const width=196;
   rect(-2,-2,width+6,70,'#192e3e55');rect(-3,-4,width+6,69,navy);
   rect(-2,-3,width+4,66,'#89a5a1');rect(0,0,width,60,'#fbfff0');rect(0,0,width,3,'#d7e4dc');
   rect(7,9,4,40,accent);
   tag(head,18,19.5,21,ink===2?'#a53429':navy,126,'left');
   tag(amount,18,44,17,accent,125,'left');
   rect(149,9,1,42,'#ccdad1');
   // The severity stripes correspond to the three recorded states.
   if(bank){
    for(let i=0;i<3;i++){rect(157,11+14*i,30,10,i===ink?accent:'#ccd8ce');tag(['正常','从严','限额'][i],172,16+14*i,9,i===ink?pearl:navy,28)}
   }else{
    const x=171,y=27;
    oval(x,y,15,15,'#d9e3da');
    g.beginPath();g.moveTo(x,y);g.arc(x,y,15,-Math.PI/2,Math.PI*2*clamp(d.serviceQuality/100)-Math.PI/2);g.closePath();g.fillStyle=accent;g.fill();
    oval(x,y,9.5,9.5,'#fbfff0');tag(Math.round(d.serviceQuality),x,y,10,navy);
    tag('市政服务',x,48,8.5,deep,38)
   }
   rect(-4,61,width+8,3,'#c7d7ca');rect(-4,64,width+8,2,deep);
   rect(26,59,15,2.5,'#1d6773');rect(44,59,14,2.5,rust);rect(151,57,15,4,'#607575')
  }
  // Plinth, cut edge, and floor inlays.
  box(-3,-3,A+6,B+6,-16,10,'#7b6256','#374f5d','#bdb38d');
  box(-3.5,-3.5,A+7,B+7,-7,4,'#c79566','#7a6356','#ead7ab');
  box(-2,-2,A+4,B+4,-3,3,cream,'#b49872','#ebe1be');
  for(let u=0;u<A;u+=10)for(let v=0;v<B;v+=10){
   const i=(u+v)%20?1:0;
   flat(u,v,Math.min(10,A-u),Math.min(10,B-v),0,factory?['#9caaa8','#94a4a0'][i]:clinic?['#d7efe5','#cae2d9'][i]:bank?['#bed0c4','#d7deca'][i]:['#e3bf91','#eaca9f'][i])
  }
  for(const [f,c] of [[3,bank||clinic||factory?'#486e71':'#974a36'],[4,cream],[5,bank||clinic||factory?'#486e71':'#974a36']]){
   const w=A-2*f,h=B-2*f;
   flat(f,f,w,.55,0,c);flat(f,f,.55,h,0,c);flat(f,B-f,w,.55,0,c);flat(A-f,f,.55,h,0,c)
  }
  // Interior walls, timber skirting and cornice of the original facade.
  box(-3,-3,3,B+3,0,103,'#dbbb8d',clinic?'#a1cfc3':bank||factory?'#77989a':'#d59361',cream);
  box(0,-3,A,3,0,103,clinic?'#def2df':bank||factory?'#aac1b7':'#f1cd91','#9f785c',cream);
  for(const [z,k,a,b,t] of [[0,21,wood,darkwood,top],[19,3,top,wood,cream],[94,6,bank?'#245469':'#387773',navy,sea],[100,2,gold,brass,cream],[102,4,sea,'#245469','#83b4a1']]){
   box(-3,-3,4,B+3,z,k,a,b,t);box(0,-3,A,4,z,k,a,b,t)
  }
  for(let i=4;i<A;i+=6)rail(i,1,.75,.75,1,17);
  for(let i=4;i<B;i+=6)rail(1,i,.75,.75,1,17);
  wall(true,1,B,103,residence?livingWall:store?shopWindow:custom?sideWall:bank?vault:archway);
  wall(false,10,1,87,whiteboard);
  for(const [u,v] of [[1,1],[1,B-1],[A-1,1]])column(u,v,101);
  function pot(u,v){
   shadow(u-3,v-3,6,6);box(u-2.6,v-2.6,5.2,5.2,0,9,'#b35d3a','#7f3f32','#65372c');
   box(u-3,v-3,6,6,8,2,'#dc8853','#8c513d','#5f4b39');
   const [x,y]=xy(u,v,10);
   for(const [a,b,col] of [[-10,-9,'#407556'],[11,-10,'#23594d'],[4,-21,'#49925f'],[-5,-18,'#81ad5a'],[2,-8,'#6f9951']]){
    poly([[x,y],[x+a*.35-4,y+b*.6],[x+a,y+b],[x+a*.6+4,y+b*.5]],col);
    line([x,y],[x+a*.85,y+b*.8],'#a2bf6333',1.25)
   }
  }
  function files(u,v,z,n){
   for(let i=0;i<n;i++)box(u+i%2*.47,v,6,4,z+i*1.6,1.52,i%2?cream:'#eec276',darkwood,i===n-1?'#eec276':'#fff4d7');
   flat(u+.8,v+.4,3,1,z+n*1.6,pearl)
  }
  function sheet(u,v,z){
   flat(u,v,4.7,6,z,'#fff7dd');
   for(let j=1;j<=4;j++)flat(u+.7,v+j,j===4?1.63:3,.38,z,'#78929a');
   flat(u+5.25,v+.75,.6,3.8,z,navy)
  }
  function chair(u,v){
   shadow(u-3,v-3,7,7);
   for(const a of [-2,2])for(const b of [-2,2])rail(u+a,v+b,1,1,0,7);
   box(u-3.5,v-3.5,7,7,7,2,navy,deep,'#38666e')
  }
  function person(u,v,k,back=false,sitting=false,role=null){
   const [a,b]=xy(u,v),scale=1.38;
   const suit=role==='medic'?'#f8ffec':role==='trainee'?'#2b7286':['#285e75','#b64d3b','#26746b','#57678a','#d28639','#334356','#79485c'][k%7];
   const hair=['#233441','#6a3728','#514039',back?'#826459':'#bec7b7','#2f2c39','#3c3330'][k%6];
   const skin=k%3===0?'#d99263':k%3===1?'#fec68d':'#edab70';
   if(!sitting)oval(a,b,10,4,'#10293744');
   g.save();g.translate(Math.round(a),Math.round(b));g.scale(scale,scale);
   const p=(x,z,w,h,col)=>rect(x,-z-h,w,h,col);
   if(!sitting){
    p(-4,1,3,9,navy);p(1,1,3,9,deep);p(-5,0,4,2,deep);p(1,0,5,2,deep)
   }
   if(sitting)g.translate(0,2);
   p(-5,8,10,10,deep);p(-4,9,8,10,suit);p(-5,11,10,6,suit);
   p(-5,16,9,2,suit);p(3,10,1,6,'#15354055');
   if(!back){
    p(-2,16,4,3,cream);p(-1,13,2,4,cream);p(0,13,1,4,bank?gold:'#a14337');
    p(-6,10,2,6,suit);p(-6,9,2,2,skin);
    p(4,11,2,5,suit);p(4,10,2,2,skin)
   }
   p(-2,18,4,3,skin);p(-4,20,8,6,skin);
   p(-5,21,2,4,skin);p(3,21,2,4,skin);p(-5,24,10,4,hair);p(-4,28,8,1,hair);
   if(back){
    p(-4,19,8,2,darkwood);p(-5,21,10,5,hair);p(-4,20,8,1,hair);p(-3,19,6,2,hair);
    if(k%2===1){p(-4,17,7,5,hair);p(-5,17,2,4,hair)}
   }else{
    p(-3,23,7,3,skin);p(-5,23,2,3,hair);
    p(-2,22,1,2,deep);p(2,22,1,2,deep);p(0,20,2,1,'#a75238');
    if(k%3===1){p(-5,20,2,6,hair);p(4,20,1,6,hair);p(-3,28,4,2,hair)}
    if(k%3===0){p(-4,23,8,1,deep);p(-3,21,3,1,deep);p(1,21,3,1,deep)}
   }
   if(role==='newlywed'){
    p(-5,5,10,14,'#b82e31');p(-4,6,7,12,'#e74734');p(-4,11,9,1,gold);
    p(-1,7,1,11,cream);p(-5,26,10,2,rust);p(3,26,3,3,gold)
   }else if(role==='merchant'){
    p(-4,9,8,7,'#e2af6c');p(-3,15,1,4,cream);p(2,15,1,4,cream);p(-2,11,4,2,sea)
   }else if(role==='tech'||role==='lead'){
    const shell=role==='lead'?'#ffefc0':'#ffaa27';
    p(-5,25,10,4,shell);p(-4,28,8,2,shell);p(-1,27,2,3,'#fff6b8');p(-6,24,12,2,role==='lead'?'#a7d6d1':'#d8761c');p(-6,25,12,1,shell);
    p(-4,11,8,2,'#83decd');p(-3,13,1,5,cream);p(2,13,1,5,cream);p(-1,13,2,3,suit);
    if(role==='lead'){p(-5,9,7,6,deep);p(-4,10,5,4,'#9ccdc4');p(-6,10,2,2,skin)}
   }else if(role==='medic'){
    p(-5,25,10,4,'#f6fff6');p(-4,28,8,2,'#f6fff6');p(-2,27,5,1,rust);p(0,26,1,3,rust);
    p(-2,12,3,5,sea);p(1,10,1,5,'#92c6b7');p(2,13,2,2,rust)
   }else if(role==='trainee'){
    p(-5,15,10,2,'#e1ac55');p(-5,25,10,4,sea);p(-6,25,11,1,'#9ecdb8')
   }
   g.restore();
   if(sitting&&back){box(u-3.75,v+2,7.5,2,7,12,'#325966',navy,'#578381');stripe(u-4,v+2,8,2,17,.6)}
  }
  function meeting(){
   // Woven runner and the speaker's dais.
   flat(18,19,85,58,0,'#844938');flat(19,20,83,56,0,'#ecb762');
   flat(20,21,81,54,0,ink===2?'#8f4036':'#b9583e');flat(22,23,77,50,0,'#8a4237');
   for(let i=21;i<101;i+=2.5)flat(i,76,.8,2,0,'#c5814e');
   pot(8,12);pot(109,9);pot(10,76);
   stripe(11,10,20,13,0,2);
   person(19,14,ink?5:1);
   const [sx,sy]=xy(19,14,20);
   line([sx+5,sy],[sx+17,sy-7],ink?'#334356':'#b64d3b',5.5);

   oval(sx+17,sy-7,2.4,2.4,'#fec68d');
   rail(14,17,10,6,1,16);stripe(13.5,16.5,11,7,16,1.5);
   wall(false,19,23,9,()=>{oval(0,0,4,4,navy);oval(0,0,2,2,gold)});
   for(const [i,x] of [40,60,80].entries()){
    chair(x,30);person(x,30,[3,2,5][i],false,true)
   }
   chair(24,49);person(24,49,6,false,true);
   // One large meeting table with an inset surface, papers, microphones and water glasses.
   shadow(28,36,64,24);rail(30,37,60,22,0,12);
   rail(27,35,66,26,12,4);stripe(26.9,34.9,66.2,26.2,15,.9);
   flat(27,35,66,26,16.2,top);flat(28,36,64,24,16.2,wood);
   flat(29,37,62,22,16.2,'#be7447');flat(32,44,55,8,16.3,'#7f4334');
   flat(33,45,53,6,16.3,'#346561');
   for(const x of [37,57,77])for(const y of [37,53]){
    sheet(x,y,16.4);
    const [a,b]=xy(x+8,y+3,16);
    oval(a,b,2.9,1.65,darkwood);rect(a-2,b-5,4,5,cream);oval(a,b-5,2,1,'#7db0af');
    const [c,e]=xy(x+2,y===37?44:52,16);
    oval(c,e,2.6,1.35,deep);line([c,e],[c+1.5,e-5],navy,1.5);
    rect(c+.8,e-6,2.5,2,ink?gold:cream)
   }
   files(50,46,16.5,ink?3:1);files(68,46,16.5,1+ink);
   for(const [i,x] of [37,58,78].entries()){chair(x,66);person(x,66,[4,0,1][i],true,true)}
   chair(98,49);person(98,49,2,true,true);
   pot(110,75)
  }
  function bankHall(){
   pot(8,10);pot(110,9);
   flat(21,44,86,32,0,'#598989');flat(22,45,84,30,0,'#82af9b');
   flat(23,46,82,28,0,'#357372');
   // The three credit states alter the review pile, signal lights and waiting line.
   for(const [k,u] of [30,58,86].entries()){
    chair(u,22);person(u,22,[0,1,3][k],false,true)
   }
   shadow(16,28,88,11);
   box(16,28,88,11,0,13,'#316666','#164554','#558989');
   box(15,27,90,13,13,3,'#ccae79','#8e704f',cream);
   for(let i=16;i<104;i+=3.5)box(i,39,.4,.32,1,11,sea,navy,cream);
   for(const [j,x] of [30,58,86].entries()){
    // Frosted glass dividers, monitor and pass-through tray.
    box(x-12,27,.56,12,16,17,'#719797','#88bdb79c','#ddf3ce');
    rail(x-9,28,6,1,16,7);wall(false,x-9,29,23,()=>{rect(0,0,12,7,deep);rect(1,1,10,5,'#638886')});
    sheet(x-4,32,16);files(x+4,30,16,1+ink);
    wall(false,x-4,39.6,12,()=>{
     rect(-1,0,18,10,deep);rect(0,1,16,8,sea);tag('0'+(j+1),8,5,8,cream);
     rect(1,-2,14,1.5,pale)
    });
   }
   box(101,27,.56,12,16,17,'#719797','#88bdb79c','#ddf3ce');
   person(30,45,2,true);person(85,45,4,true);
   if(ink||d.late)person(58,45,6,true);
   const waiting=Math.min(5,1+ink+Math.ceil((d.late||0)/2));
   for(let i=0;i<waiting;i++){
    const u=28+i*15,v=60+(i%2)*7;
    person(u,v,i+2,true);box(u+3,v,3,2,9,7,'#e1ba76','#975742',cream)
   }
   for(const y of [53,73]){
    for(let i=0;i<4;i++){
     const x=22+i*22,[a,b]=xy(x,y);
     oval(a,b,4.4,2.3,navy);rect(a-1,b-15,2,15,gold);oval(a,b-15,2,2,cream);
     if(i!==3){line([a,b-14],[a+22,b+2],'#8a3c30',2);line([a+22,b+2],[a+44,b+8],'#ae4438',2)}
    }
   }
   // Number dispenser in the foyer.
   rail(104,58,6,8,0,18);box(103,57,8,10,17,8,navy,deep,sea);
   wall(false,107,67,24,()=>{rect(-6,0,12,5,'#93dcc6');rect(-3,6,6,3,cream)});
   pot(9,73);pot(109,76)
  }
  function bench(u,v,w,h,z=14){
   shadow(u,v,w,h);
   for(const a of [u+1,u+w-2.5])for(const b of [v+1,v+h-2.5])rail(a,b,1.5,1.5,0,z-2);
   rail(u,v,w,h,z-3,3)
  }
  function scope(u,v,z,on){
   rail(u,v,8,2,z,3);box(u-2,v,12,2,z+2,12,deep,navy,'#649199');
   wall(false,u-1,v+2,z+13,()=>{
    rect(0,0,20,10,'#0e3646');
    if(on){
     for(let i=0;i<18;i++)rect(i+1,4+Math.sin(i*.5)*2.5,1.5,1.6,'#7ae4b0');
     rect(1,8,8,1,gold)
    }
   })
  }
  function workshop(){
   // A marked service aisle separates two rows of three identical jigs.
   for(const v of [10,37,48,75]){
    flat(7,v,102,1,0,'#e3ac4b');
    for(let i=9;i<106;i+=5)flat(i,v,1.35,1,0,navy)
   }
   for(const u of [9,44,79])for(const v of [11,49]){
    flat(u,v,29,25,0,'#3f5a63');flat(u+1,v+1,27,23,0,'#789394');
    flat(u+1,v+1,27,1,0,'#aed0bc')
   }
   for(const j of [0,2,4,1,3,5]){
    const [u,v]=bays[j],robot=j<state.bots;
    if(robot){
     shadow(u-5,v-5,10,10);
     rail(u-5,v-5,10,10,0,4);box(u-4,v-4,8,8,4,6,navy,deep,'#567381');
     const [a,b]=xy(u,v,10);oval(a,b,10,4.7,deep);oval(a,b-2,9,4,'#ea8727')
    }else person(u,v,0,false,false,'tech');
    // Keep the part and vice in place while the operator is replaced.
    const m=u+7,n=v-6;
    shadow(m,n,10,9);box(m,n,10,9,0,10,'#385468',deep,'#91afb1');
    box(m-.5,n-.5,11,10,10,2.4,'#92a7a5','#557889','#c2d3c8');
    wall(false,m,n+9,9,()=>{
     rect(1,0,18,6,navy);rect(2,1,4,4,robot?'#ffbd40':'#7bdec3');
     for(let i=0;i<3;i++)rect(9+3*i,1,1.5,4,'#61848a')
    });
    rail(m+1,n+1,7,6,12.5,3);
    const [a,b]=xy(m+4,n+3,16);
    oval(a,b,7.5,4.2,navy);oval(a,b-1.6,6,3.3,'#ceebda');oval(a,b-1.6,3.7,2,deep);
    for(const k of [0,7])box(m+k,n+1,2.2,5,12,5,'#718f92','#35495b','#d5e0d1')
   }
   // The inspector remains, even once all the jigs run automatically.
   person(109,51,2,false,false,'lead');
   rail(106,26,8,12,0,15);scope(107,33,15,true);
   for(let j=0;j<3;j++)flat(107+j*2,36,1.4,1.4,15.2,j?gold:rust);
   rail(9,73,18,8,0,15);
   wall(false,9,81,14,()=>{for(const y of [0,4,8]){rect(1,y,34,3,rust);rect(11,y,12,1.4,cream)}});
   flat(11,74,12,5,15.2,navy);flat(12,75,8,1,15.4,cream)
  }
  function classroom(){
   // Raised demonstration bench and the instructor's gear model.
   rail(9,8,32,14,0,2);if(!(night&&state.limited))person(21,14,5);
   bench(13,19,21,7);sheet(16,19,14.2);
   wall(false,25,24,20,()=>gear(0,0,8,'#2d5160','#abb8a7'));
   pot(107,10);pot(10,76);
   const count=Math.min(6,state.students),on=!(night&&state.limited);
   for(const [i,[u,v]] of [[39,37],[65,37],[91,37],[39,65],[65,65],[91,65]].entries()){
    const trainee=on&&i<count;
    if(i===5&&!state.expanded&&!trainee){
     rail(u-10,v-5,20,8,0,12);files(u-8,v-4,12,3);files(u+1,v-4,12,2);continue
    }
    bench(u-11,v-6,21,10);
    flat(u-10,v-5,11,7,14.1,'#306568');sheet(u+3,v-4,14.2);
    if(state.expanded||i%3===0)scope(u-7,v-5,14,on);
    else{
     for(let j=0;j<3;j++)box(u-9+j*3,v-4,2,2,14.3,3,j?navy:rust,deep,j?cream:gold);
     flat(u-9,v,7,1,14.5,'#eab15f')
    }
    chair(u,v+9);
    if(trainee)person(u,v+9,i+1,true,true,'trainee')
   }
   // Wall-side tool rack with coiled leads and probes.
   rail(7,38,7,22,0,18);
   for(let j=0;j<3;j++){const [x,y]=xy(10,42+6*j,19);oval(x,y,6,3,navy);oval(x,y-1,4,2,[gold,rust,'#8bdac8'][j])}
  }
  function clinicHall(){
   const on=!(night&&state.limited);
   // Curtain, raised headboard, pillow, blanket and drip stand.
   function bed(u,v,k){
    for(const a of [0,29])rail(u+a,v-.4,.8,.8,0,41);
    rail(u,v,30,.8,41,1.4);
    for(let j=0;j<7;j++){
     const a=u+j*1.6;
     box(a,v,1.6,1.3,8,32,j%2?'#4baba3':'#83d7ba',sea,cream)
    }
    const y=v+4;
    bench(u,y,29,13,9);
    box(u,y,1,13,5,13,'#c7e4dc',sea,pearl);
    box(u,y,29,13,9,5,'#e4f7ea','#abc9c9','#faffed');
    box(u+1,y+2,7,9,14,3,'#cce2de','#b6d6c9','#fffcf0');
    if(on||k===0){
     const [x,b]=xy(u+6,y+6,18);
     oval(x-2,b,7,5,'#513a35');oval(x+1.5,b+1,5,4,'#efb683');rect(x,b,3,.9,navy)
    }
    box(u+9,y-.2,18,13.4,11,6,'#5395bd','#477592','#87c6db');
    box(u+9,y-.2,3,13.4,11,6.6,'#c7e8d8','#9abcc9',pearl);
    for(let j=0;j<3;j++)flat(u+14+j*3,y+.1,.65,13,17.1,'#a8e1e2');
    rail(u+28,y,1,13,6,11);
    const [a,b]=xy(u+15,v+2,37);
    rect(a,b-7,1.8,43,navy);rect(a-6,b-7,13,1.8,navy);
    rect(a+2,b-5,7,11,pearl);rect(a+3,b-1,5,6,'#75c1cc');
    line([a+5,b+5],[a+5,b+18],cream,1.3);line([a+5,b+18],[a-4,b+23],cream,1.3);
    if(state.expanded||state.power)scope(u+21,v+2,19,true)
   }
   bed(20,12,0);
   if(state.expanded)bed(66,12,1);
   else{
    pot(100,15);
    bench(65,13,19,9,18);files(67,14,18,3);sheet(76,14,18.1);
    if(on)person(77,28,2,false,false,'medic')
   }
   person(44,34,2,false,false,'medic');
   if(state.expanded)person(90,36,0,false,false,'medic');
   flat(12,44,40,30,0,'#91bfb1');flat(13,45,38,28,0,'#aad4c5');
   chair(28,49);if(on)person(28,49,1,false,true,'medic');
   bench(16,54,30,11,16);scope(20,56,16,on);sheet(30,57,16);files(37,56,16,2);
   wall(false,16,65,13,()=>{rect(0,0,60,11,sea);cross(30,5.5,4.8,pearl)});
   if(on)person(38,72,4,true);
   // Waiting seats and a medical trolley.
   for(const u of [70,81,92]){chair(u,65);if(on&&u!==81)person(u,65,u===70?1:6,true,true)}
   rail(58,38,12,8,0,14);wall(false,58,46,13,()=>{rect(0,0,24,12,pearl);cross(12,6,5,rust)});
   for(let j=0;j<3;j++)box(60+j*3,40,2,3,14,5,pearl,'#9ccfc4',j===1?rust:sea);
   pot(108,70)
  }
  function nameplate(u,v,z,name){
   wall(false,u,v,z,()=>{
    rect(-1,-1,36,16,brass);rect(0,0,34,14,navy);tag(name,17,7,11,pearl,30)
   })
  }
  function office(){
   // An open service desk in city hall and an analyst's workstation at the bank.
   flat(22,28,69,47,.1,bank?'#376476':'#a56945');
   flat(23,29,67,45,.1,bank?'#638989':'#c9995d');
   pot(11,15);
   rail(28,6,41,9,0,16);
   for(let i=0;i<11;i++){
    const c=[sea,navy,rust,brass][i%4];
    box(30+i*3.2,8,2.7,5,16,8+i%3,c,deep,cream);
    flat(30+i*3.2,9,2.7,1,24+i%3,pearl)
   }
   files(65,9,16,3);pot(103,14);
   // Guest seating.
   for(const v of [45,57,69]){chair(15,v);if(v===57||(!bank&&v===69))person(15,v,Math.floor(v/9),false,true)}
   chair(53,34);person(53,34,state.event.j,false,true);
   const [px,py]=xy(53,34,19);rect(px+1,py,5,4,pearl);rect(px+1,py,5,1,sea);
   bench(31,40,47,14,16);
   files(33,43,16,bank?2:4);sheet(48,44,16);
   // Display angled toward the aisle.
   rail(61,44,9,4,16,2);rail(65,45,2,2,18,5);
   wall(false,57,47,40,()=>{
    rect(0,0,36,22,deep);rect(2,2,32,18,bank?'#204f62':'#edfff3');
    if(bank){
     for(let i=0;i<6;i++)rect(4+5*i,18-[4,8,5,9,12,10][i],3,[4,8,5,9,12,10][i],i%2?gold:'#7dd1be')
    }else{
     rect(3,3,30,4,sea);for(let y=9;y<19;y+=3)rect(5,y,y===18?10:21,1,'#648892');
     rect(26,13,5,5,rust)
    }
   });
   flat(59,49,11,3.5,16,deep);flat(60,50,9,1,16,'#95b8af');
   nameplate(40,54,23,state.person);
   if(bank){
    bench(87,31,16,25,14);files(89,35,14,4);files(95,42,14,3);sheet(90,47,14);
    chair(79,66);person(79,66,5,true,true);
    rail(44,63,13,8,0,10);sheet(48,64,10)
   }else{
    rail(84,26,17,11,0,25);wall(false,85,37,23,()=>{rect(0,0,30,20,cream);tag('受理',15,10,11,navy,27)});
    person(69,66,4,true);
    for(const u of [76,99]){
     box(u,64,3,3,0,2,navy,deep,gold);stripe(u+1,65,1,1,2,13)
    }
    line(xy(77.5,65,14),xy(100.5,65,14),rust,2.5)
   }
   pot(105,74)
  }
  function nursery(){
   flat(24,20,69,53,.1,'#77afa6');flat(25,21,67,51,.1,'#c5ded0');
   // Folded blankets and a changing table against the rear wall.
   rail(15,9,39,12,0,14);box(17,10,22,9,14,3,'#e0ad8e','#bf8073','#fff2dd');
   for(let i=0;i<3;i++)box(43,11,8,6,14+2*i,2,sea,'#6ca99d',i===2?cream:pearl);
   pot(104,14);pot(13,70);
   for(const v of [36,48])chair(15,v);
   person(23,33,2,false,false,'medic');
   person(66,31,state.event.j,false,false);
   person(83,42,3,false,false);
   // A wheeled bassinet, high rails at the back, the front lowered.
   const u=43,v=41;
   shadow(u-1,v-1,31,18);
   for(const a of [u+1,u+26])for(const b of [v+1,v+14]){
    const [x,y]=xy(a,b);oval(x,y-2,3,3,navy);rail(a,b,1.5,1.5,2,10)
   }
   box(u,v,29,17,9,5,sea,'#4e8d8a',pearl);
   box(u,v,29,1,14,6,'#9ccfc4',sea,cream);
   box(u+1,v+1,27,15,14,3,'#fccfae','#c89587','#fff5d9');
   const [x,y]=xy(u+7,v+8,20);
   g.save();g.translate(x,y);g.scale(.79,.79);g.translate(-x,-y);
   oval(x,y,15,11,'#e2af97');oval(x,y-2,15,11,pearl);oval(x,y-3,10,9,'#f8bb87');
   rect(x-6,y-11,9,3,'#6f4436');rect(x-9,y-9,5,3,'#6f4436');
   for(const a of [-6,2])rect(x+a,y-4,4,1.6,navy);
   rect(x-1,y,3,2,'#b95349');g.restore();
   box(u+11,v+2,15,13,17,4,'#e78d76','#c6645d','#ffb18a');
   flat(u+11,v+2,2,13,21,'#fff5d6');
   for(let j=0;j<3;j++)flat(u+16+j*3,v+4,1,9,21,'#ffdea9');
   box(u,v+16,29,1,14,3,'#498b89',sea,pearl);
   nameplate(49,58,14,'宝宝');
   // A low stool, a wrapped gift and bedside flowers.
   chair(35,59);rail(91,60,13,10,0,13);
   box(93,61,7,7,13,6,rust,'#aa4755','#ef967a');
   flat(96,61,1.5,7,19,gold);flat(93,64,7,1.5,19,gold);
   pot(75,72);
   for(const [a,b] of [[-5,0],[4,-2],[0,-5],[6,4],[-3,5]]){
    const [x,y]=xy(75,72,21);oval(x+a,y+b,3,3,b===0?cream:'#f37e65')
   }
  }
  // Domestic rooms share a view of the harbour, with a different wall and
  // furniture arrangement for each occasion. Only the sill carries a caption.
  function signText(){
   if(store)return state.event.repairShop?'林川 · 合伙开店':state.person+' · '+state.amount;
   if(wedding)return state.partner?state.person+'与'+state.partner+'新婚':state.person+' · 新婚';
   return state.person+' · '+state.amount
  }
  function livingWall(){
   rect(8,12,150,69,'#bb8056');rect(11,15,144,63,cream);
   rect(14,18,138,56,night?'#204665':'#84d1d6');
   oval(115,31,9,9,night?'#ffebc5':'#fff4ca');
   for(let j=0;j<12;j++){
    const h=7+(j*17)%19,x=14+j*11.5;
    rect(x,60-h,12,h,night?'#173447':j%2?'#699397':'#63909c');
    for(let k=0;k<3;k++)rect(x+2,62-h+k*4,5,1.8,night?'#ffc873':'#a1cac2')
   }
   rect(14,60,138,14,night?'#22526c':'#39939b');
   for(let i=0;i<9;i++)rect(16+i*15,63+i%3*3,9,1,night?'#538793':'#95d4cd');
   for(const x of [44,81,118])rect(x,16,4,60,cream);
   rect(11,40,142,3,cream);rect(6,76,154,5,'#fff6d2');
   rect(2,8,165,4,darkwood);
   for(const x of [6,134])for(let i=0;i<4;i++){
    const side=i%2,shade=wedding?['#a12e31','#d34537']:['#316566','#41887b'];
    rect(x+i*7,12,7,73-i%3,shade[side]);
    rect(x+i*7,61,7,4,gold)
   }
  }
  function portPrint(x,y){
   rect(x-3,y-3,72,48,darkwood);rect(x-1,y-1,68,44,pearl);
   rect(x+2,y+2,62,38,'#87bbb2');oval(x+47,y+12,7,7,'#ffdea2');
   rect(x+2,y+25,62,15,'#2d6d77');rect(x+9,y+33,38,1,'#76bbae');
   poly([[x+14,y+28],[x+49,y+28],[x+41,y+34],[x+20,y+34]],navy);
   poly([[x+30,y+6],[x+30,y+26],[x+14,y+26]],cream);
   poly([[x+33,y+10],[x+33,y+26],[x+46,y+26]],rust)
  }
  function lantern(x,y){
   rect(x-1,0,2,y,darkwood);oval(x,y,15,16,'#9b2931');oval(x,y,11.5,16,'#e54434');oval(x,y,6,16,'#fe6c3e');
   for(const a of [-17,14])rect(x-8,y+a,16,4,'#e9ad45');
   rect(x-2,y+18,4,9,rust);rect(x-3,y+22,6,2,gold)
  }
  function key(x,y,k){
   g.save();g.translate(x,y);g.scale(k,k);g.rotate(-.64);
   for(const [w,c] of [[2,'#804529'],[0,'#ffcd54']]){
    rect(-w,-3-w,31+w*2,6+w*2,c);rect(18-w,2,4+2*w,7+w,c);rect(27-w,2,4+2*w,9+w,c);
    oval(0,0,11+w,11+w,c)
   }
   oval(0,0,5.5,5.5,'#935130');oval(0,0,4,4,cream);rect(10,-2,20,1.4,pearl);g.restore()
  }
  function familyWall(){
   if(wedding){
    for(let i=0;i<12;i++){
     const x=6+i*16,y=1+Math.sin(i*Math.PI/11)*7;
     poly([[x-6,y],[x+6,y],[x,y+9]],i%2?'#ab302b':'#f29a42')
    }
    lantern(26,31);lantern(170,31);
    poly([[98,6],[135,35],[98,65],[61,35]],'#efbd59');
    poly([[98,9],[131,35],[98,62],[65,35]],'#bf2e2f');
    tag('囍',98,35,39,'#ffdf75',46)
   }else if(state.scene==='home'){
    portPrint(5,6);
    rect(95,4,95,46,'#783f32');rect(98,7,89,40,'#ffecbc');
    key(112,32,.77);tag('新居',161,28,18,'#943f2f',44)
   }else{
    portPrint(6,5);
    rect(94,8,95,40,'#6d4031');rect(97,11,89,34,'#f9dca0');
    tag(state.amount,141,28,16,navy,82)
   }
  }
  function rug(c){
   flat(22,22,72,48,.15,'#6e3a32');flat(23,23,70,46,.2,'#e9bc78');
   flat(24,24,68,44,.3,c);flat(26,26,64,40,.35,cream);flat(26.5,26.5,63,39,.4,c);
   for(let i=0;i<18;i++)for(const v of [20.5,70])flat(23+i*4,v,1.5,1.5,.4,cream)
  }
  function sofa(u,v){
   shadow(u,v,13,35);
   box(u,v,13,35,1,7,'#367066','#25515a','#79af95');
   box(u,v,3,35,8,12,'#447e71','#336663','#82b096');
   for(let j=0;j<3;j++)box(u+3,v+2+j*10.4,9.5,9.9,8,2,'#5a9991','#477e7c','#a0c4a4');
   for(const b of [v,v+32])box(u,b,13,3,8,6,'#478273','#2d625f','#82b096');
   box(u+3,v+3,3,6,10,7,brass,rust,gold)
  }
  function parcel(u,v,z=0,open=false){
   shadow(u,v,12,10);
   box(u,v,12,10,z,11,'#c88245','#98542d','#e9ae69');
   const h=z+11;
   if(open){
    flat(u+1,v+1,10,8,h,'#60352b');
    box(u+2,v+2,8,5,h,2,'#ce6944','#934536',cream);
    for(const a of [u,u+12]){
     const b=a===u?-4:4;
     poly([xy(a,v,h),xy(a+b,v,h+4),xy(a+b,v+10,h+4),xy(a,v+10,h)],'#f1bf79')
    }
   }else{
    flat(u+5,v,2,10,h,cream);
    wall(false,u+5,v+10,h,()=>rect(0,0,4,4,cream))
   }
   wall(false,u,v+10,h,()=>{
    rect(2,5,8,4,pearl);rect(3,6,5,1,'#926446');
    for(const x of [16,20]){rect(x,4,1,5,darkwood);poly([[x-1.6,5],[x+.5,2],[x+2.6,5]],darkwood)}
   })
  }
  function travelBag(u,v,c){
   stripe(u+3,v+1,7,1,13,3);rail(u+4,v+1,5,1,13,2);
   box(u,v,13,5,0,13,c,'#6c4032',gold);
   wall(false,u,v+5,13,()=>{
    for(const x of [4,20])rect(x,0,2,13,cream);
    rect(10,4,6,4,darkwood);rect(11,5,4,2,gold)
   })
  }
  function flowers(u,v,z){
   box(u-2,v-2,4,4,z,6,cream,'#c27858','#fff6d4');
   const [x,y]=xy(u,v,z+10);
   for(let i=0;i<7;i++){
    const dx=Math.cos(i*2.7)*7,dy=Math.sin(i*2.7)*5;
    line([x,y+5],[x+dx,y+dy],sea,2);
    oval(x+dx,y+dy,3,3,[rust,'#ffa447',pearl,'#f25e51'][i%4])
   }
  }
  function livingRoom(){
   const a=state.event,out=state.departing,buying=state.scene==='home';
   const index=a.person==='林川'?3:a.j,other=['明远','小满','予安'].indexOf(state.partner);
   if(!out)rug(wedding?'#ae3635':'#478189');
   rail(36,5,46,9,0,13);
   if(!out){
    sofa(7,25);pot(11,12);pot(104,14);
    files(66,7,13,2);flowers(44,9,13)
   }else parcel(39,5,13);
   if(wedding){
    // Red silk, paired cups and a family meal at home.
    for(const u of [38,75]){stripe(u,9,1.6,2,13,10);box(u,9,1.6,2,23,3,rust,brass,cream)}
    person(48,31,index,false,false,'newlywed');person(60,31,other<0?4:other,false,false,'newlywed');
    const [x,y]=xy(54,31,20);
    oval(x,y,6,5,'#af2634');oval(x-3,y-2,3,3,'#ffcc6a');oval(x+3,y,3,3,cream);
    bench(35,42,37,17,13);flat(35,42,37,17,13,'#c23931');
    for(const u of [36,70])flat(u,42,1,17,13,gold);
    for(const [u,v,c] of [[44,49,gold],[55,52,rust],[64,48,'#578460']]){
     const [a,b]=xy(u,v,14);oval(a,b,10,5,cream);oval(a,b,7,3.8,c);
     for(const i of [-4,0,4])rect(a+i,b-2,2,2,pearl)
    }
    for(const u of [49,55])box(u,43,2,2,13,4,cream,brass,gold);
    person(26,51,3);person(82,40,5,true);person(68,69,2,true);
    for(let i=0;i<3;i++){
     const u=85+8*i,v=61;box(u,v,7,7,0,7,rust,'#8e2924','#ee5c40');
     flat(u+3,v,1.5,7,7,gold);flat(u,v+3,7,1.5,7,gold)
    }
   }else if(buying){
    parcel(84,19);parcel(84,19,11,true);
    person(49,32,index);if(a.paired)person(61,32,other<0?4:other);
    bench(32,43,39,17,14);
    flat(36,45,11,12,14,pearl);
    for(let i=0;i<4;i++)flat(37,47+2*i,8,.6,14,'#928675');
    flat(43,54,2,2,14,rust);
    key(...xy(55,51,16),.78);
    parcel(85,55,0,true);pot(103,71)
   }else{
    const together=a.paired||a.person==='林川'||a.address==='跟父母同住';
    parcel(29,20);parcel(29,20,11);parcel(41,21,0,!out);
    if(out){parcel(8,39);parcel(9,53);parcel(9,53,11);rail(80,10,18,8,0,18)}
    person(52,36,index);if(together)person(68,36,a.address==='跟父母同住'?3:4);
    travelBag(48,50,out?rust:sea);parcel(68,51,0,!out);
    parcel(83,31);parcel(83,31,11,!out);
    if(out){travelBag(87,61,sea);parcel(31,59)}
    else{flowers(30,57,0);pot(89,65)}
   }
   pot(12,75)
  }
  function tools(u,v){
   box(u,v,10,6,14,7,'#a6362d','#742e2c','#e15a36');
   wall(false,u,v+6,21,()=>{rect(0,2,20,1,navy);rect(8,2,4,3,cream)});
   rail(u+2,v+2,6,1,21,2);
   for(const a of [u+1,u+7]){
    const [x,y]=xy(a,v+13,17);gear(x,y,7,navy,'#adbdac')
   }
   for(let j=0;j<3;j++){
    const [x,y]=xy(u+1+j*3,v+21,15);
    line([x,y],[x-8,y+4],navy,2);line([x,y],[x+5,y-2.5],gold,3)
   }
  }
  function shopWindow(){
   if(state.shut){
    rect(5,13,155,69,navy);
    for(let y=15;y<81;y+=6){rect(7,y,151,5,'#638091');rect(7,y,151,1,'#95aab0')}
    rect(60,37,48,22,cream);tag('停业',84,48,16,'#a34538',41)
   }else{
    for(const x of [6,40,96,130])windowAt(x);
    rect(73,15,23,61,navy);rect(76,21,17,40,night?'#455069':'#89c5c6');
    rect(88,52,4,3,gold);rect(76,65,17,9,brass)
   }
   // The rolled-up awning leaves just its rail above the glass.
   if(night||state.shut){rect(0,6,168,4,navy);rect(0,7,168,1,brass);return}
   for(let i=0;i<12;i++){
    const x=i*14,c=i%2?cream:'#c7503d';
    rect(x,6,14,13,c);oval(x+7,19,7,4,c)
   }
  }
  function stockWall(){
   rect(-2,-4,200,70,darkwood);rect(1,-2,194,63,'#753e28');
   rect(0,-3,196,20,state.shut?'#4b5656':sea);
   tag(state.event.repairShop?'工友修理铺':state.person+'的小店',98,7,15,cream,156);
   if(state.event.repairShop){
    rect(2,17,192,42,'#41606a');
    for(let i=0;i<5;i++)gear(17+i*17,34+(i%2)*9,11-i%2*4,'#c7ddd2',navy);
    for(let x=103;x<191;x+=15){
     rect(x,29,3,24,'#c9ddda');rect(x-2,39,7,15,x%2?gold:rust);
     rect(x-4,25,11,7,cream);rect(x-1,24,5,4,navy)
    }
    return
   }
   for(let row=0;row<2;row++){
    const y=38+row*21;
    for(let j=0;j<18;j++){
     if(state.shut&&j%6!==3)continue;
     const x=5+j*10.5,h=10+(j*7+row*2)%7;
     const c=[gold,'#dc6943','#8fc6ad','#eec8a3','#678aa3'][Math.floor(j/3+row*2)%5];
     rect(x,y-h,8,h,c);rect(x,y-h,8,2,cream);
     rect(x+1.5,y-h+5,5,3,'#fff1c8');
     if(j%4===0)rect(x+2,y-h-2,4,2,cream)
    }
    rect(0,y,196,3,'#cb874c');rect(0,y,196,1,'#f0bb78')
   }
   for(const x of [0,64,130,193])rect(x,17,3,46,top)
  }
  function shopFloor(){
   const closed=state.shut;
   if(!closed)flat(23,25,64,39,.3,'#bc804b');
   for(const u of [16,94]){
    rail(u,14,14,33,0,14);
    if(state.event.repairShop){tools(u+2,17);continue}
    if(closed){if(u===16)parcel(u+1,18,14);continue}
    for(let i=0;i<3;i++){
     const v=15+10*i;
     box(u+1,v,12,9,14,2,'#ad693b','#633833','#78422d');
     for(let j=0;j<3;j++)for(let h=0;h<2;h++){
      const [x,y]=xy(u+3+j*3.5,v+2.5+h*4,17);
      oval(x,y,4,3,['#e7b14c','#cc5132','#80a95c'][(i+(u===16?0:1))%3]);rect(x-1,y-3,2,1.5,sea)
     }
    }
   }
   if(state.event.repairShop)person(69,26,2,false,false,'tech');
   person(54,27,state.event.j,false,false,state.event.repairShop?'tech':closed?null:'merchant');
   rail(32,34,47,14,0,17);
   wall(false,32,48,15,()=>{
    rect(1,0,92,14,closed?'#785242':sea);tag(state.event.repairShop?'接修处':closed?'清点存货':'钟楼商街',39,7,11,cream,70)
   });
   sheet(49,38,17);files(68,39,17,closed?4:1);
   box(36,37,9,8,17,4,navy,deep,'#9fb5a7');
   wall(false,36,43,31,()=>{
    rect(0,0,18,10,navy);rect(2,2,14,6,closed?'#254150':'#84d5a5');
    if(!closed)for(const x of [6,10,13])rect(x,3,1.5,4,navy)
   });
   if(closed){
    parcel(52,56,0,true);parcel(75,58);parcel(75,58,11);parcel(31,56);travelBag(88,55,sea)
   }else{
    if(!state.event.repairShop)person(76,54,4,true);
    person(41,70,2,true);
    bench(82,60,21,13,11);
    for(let i=0;i<5;i++)box(83+i*3.8,63,3,6,11,6+i%3,sea,navy,i%2?cream:gold);
    parcel(11,60);flowers(74,38,17);pot(106,73)
   }
  }

  if(residence)livingRoom();
  else if(store)shopFloor();
  else if(state.scene==='nursery')nursery();
  else if(state.scene==='office')office();
  else if(factory)workshop();
  else if(clinic)clinicHall();
  else if(school)classroom();
  else if(bank)bankHall();
  else meeting();
  // Preserve the outer facade, stair and cut cornices along the two open edges.
  for(const [u,v,w,h] of [[0,B,118,2],[A,0,2,47],[A,73,2,13]]){
   box(u,v,w,h,0,7,'#e9c293','#b98961',cream);
   box(u-.4,v-.4,w+.8,h+.8,6.6,2.1,sea,navy,'#76aaa1')
  }
  for(const [u,v] of [[118,46],[118,74],[118,86],[23,86]])column(u,v,12);
  for(let j=0;j<4;j++)box(A+4*j,47-j*.85,4,26+j*1.7,-16,16-4*j,cream,'#987454','#ebd6ae');
  wall(false,32,B+2.6,6,()=>{
   rect(-2,-2,116,20,gold);rect(-1,-1,114,18,navy);
   tag(residence||store?signText():factory?'北 汐 机 修 厂':school?'北 汐 技 校':clinic?'社 区 诊 所':bank?'北 汐 银 行':'北 汐 市 政 厅',56,8,12.4,cream,108)
  });
  // In the evening the windows go dark, leaving the board and desk lamps lit.
  if(night){
   g.save();g.globalCompositeOperation='source-atop';g.fillStyle='#061d425b';g.fillRect(0,0,W,H);
   for(const [x,y,r] of [[292,109,144],[195,204,88],[309,245,80]]){
    const glow=g.createRadialGradient(x,y,2,x,y,r);glow.addColorStop(0,'#ffd67931');glow.addColorStop(1,'#ffb54500');g.fillStyle=glow;g.fillRect(0,0,W,H)
   }
   g.restore();wall(false,10,1,87,whiteboard)
  }
  return c
 }
 function equipment(g,state,t,still){
  const stroke=(a,b,color,width)=>{
   g.lineWidth=width;g.strokeStyle=color;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()
  };
  const dot=(p,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(...p,r,0,Math.PI*2);g.fill()};
  const navy='#102939',steel='#c1dfdc',amber='#ffad28',ivory='#ffea85';
  const clock=still?0:t;
  g.save();g.lineCap='round';
  if(state.zone===1){
   const b=2.8*Math.sin(clock*1.7);
   stroke([209,128],[220,119],'#334356',6);stroke([220,119],[244+b,82+b*.5],navy,2);dot([220,119],3.2,'#fec68d');dot([244+b,82+b*.5],2.4,ivory)
  }else if(state.zone===10){
   g.translate(...iso(10,1,87));g.transform(1,.5,0,1,0,0);
   const trace=[[9,48],[18,48],[21,46],[23,50],[26,43.5],[29,52],[32,47],[36,48],[48,48]];
   for(let i=1;i<trace.length;i++)stroke(trace[i-1],trace[i],'#75f4c4',1.45);
   const x=9+(clock*.62%1)*39,k=trace.findIndex(q=>q[0]>x);
   if(k>0){const [a,b]=trace[k-1],[u,v]=trace[k];dot([x,b+(v-b)*(x-a)/(u-a)],1.8,'#e1fff1')}
  }else for(const [j,[u,v]] of bays.entries()){
   const [x,y]=iso(u,v),phase=clock*2.35+j*2.1,reach=(Math.cos(phase)+1)/2;
   if(j>=state.bots){
    // Wrench and gloved hand rotate around the same fixed part.
    const tip=[x+24,y-10],hand=[x+11+reach*2,y-14-reach*5];
    stroke([x+4,y-21],hand,'#23506b',5.5);stroke(hand,tip,navy,4);
    stroke(hand,tip,steel,2.4);dot(hand,3.1,'#e29a50');dot(tip,3,steel);dot(tip,1.5,navy);
    continue
   }
   // Solve both rigid links in the vertical plane through the spindle.
   const base=[x,y-12],wrist=[x+24-7*reach,y-23-10*reach],dx=wrist[0]-base[0],dy=wrist[1]-base[1];
   const r=Math.hypot(dx,dy),a=(24*24-27*27+r*r)/(2*r),h=Math.sqrt(24*24-a*a);
   const elbow=[x+(a*dx+h*dy)/r,base[1]+(a*dy-h*dx)/r];
   const tip=[wrist[0],wrist[1]+13];
   g.beginPath();g.moveTo(x-4,y-11);g.quadraticCurveTo(elbow[0]-16,elbow[1]-21,...wrist);g.strokeStyle=navy;g.lineWidth=2.5;g.stroke();
   for(const [p,q] of [[base,elbow],[elbow,wrist]]){
    stroke(p,q,navy,13);stroke(p,q,'#d6681f',9.4);
    stroke([p[0],p[1]-1],[q[0],q[1]-1],amber,7);
    stroke([p[0],p[1]-3],[q[0],q[1]-3],ivory,1.7)
   }
   stroke(wrist,tip,navy,4);stroke(wrist,[wrist[0],wrist[1]+7],'#b54a30',8);
   for(const p of [base,elbow,wrist]){
    dot(p,6.6,navy);dot(p,4.7,amber);dot(p,3,navy);dot(p,1.6,steel)
   }
   if(reach<.1){
    const glow=g.createRadialGradient(...tip,0,...tip,9);
    glow.addColorStop(0,'#e8ffff');glow.addColorStop(1,'#5feeff00');dot(tip,9,glow);dot(tip,2.2,'#eeffff')
   }
  }
  g.restore()
 }
 function accentFrame(g,state,t,still){
  if(state.zone===6||state.zone===3){
   if(still||state.shut)return;
   g.save();
   if(state.scene==='wedding'){
    // Twin candle flames.
    for(const u of [38,75]){
     const [x,y]=iso(u+1,10,28);
     g.fillStyle='#ffe679';g.fillRect(x-1.5,y-1,3,4+1.3*Math.sin(t*7+u))
    }
   }else if(state.scene==='home'){
    const [x,y]=iso(55,51,16);g.globalAlpha*=Math.max(0,Math.sin(t*2.7));
    g.fillStyle='#fff9ce';g.fillRect(x-6,y-11,2,9);g.fillRect(x-10,y-7,10,2)
   }else if(state.scene==='shop'){
    const [x,y]=iso(36,43,31);g.fillStyle=Math.sin(t*3)>.1?'#edf9d7':'#4a9e80';g.fillRect(x+3,y+5,1.5,2.5)
   }
   g.restore();return
  }
  if(state.scene==='nursery'){
   const [x,y]=iso(49,47,51);
   g.save();g.translate(x,y);const k=still?1:1+.105*Math.sin(t*4);g.scale(k,k);
   g.fillStyle='#cc443f';
   for(const [a,b,w] of [[-7,-6,5],[2,-6,5],[-9,-3,18],[-9,0,18],[-6,3,12],[-3,6,6]])g.fillRect(a,b,w,3);
   g.fillStyle='#ffddbc';g.fillRect(-6,-3,3,2);g.restore();return
  }
  if(state.scene==='office'){
   const [x,y]=iso(73,47,36);
   g.fillStyle=still||Math.sin(t*4)>0?'#62ce9e':'#217567';g.fillRect(x-1,y-1,2,2);return
  }
  if(state.zone!==4&&state.zone!==5)return equipment(g,state,t,still);
  const cycle=still?0:Math.sin(t*1.4);
  if(!state.bank){
   // The speaker indicates the balance on the lower line of the whiteboard.
   const x=254+cycle*11,y=117+cycle*5.5;
   g.lineWidth=1.38;g.strokeStyle='#213845';g.beginPath();g.moveTo(215,121);g.lineTo(x,y);g.stroke();
   g.fillStyle='#be5238';g.fillRect(x-1.6,y-1.5,3.3,3.3);
   // One delegate takes notes.
   g.save();g.translate(216,194);g.rotate(cycle*.22);
   g.fillStyle='#303c43';g.fillRect(-.72,-4,1.55,7);g.restore()
  }else{
   // A changing teller display and the matching file tray.
   const slot=still?0:Math.floor(t/2.5)%3;
   g.save();g.translate(162+56*slot,167+28*slot);g.transform(1,.5,0,1,0,0);
   g.fillStyle=['#84ebbe','#ffc569','#ff8665'][state.ink];g.fillRect(0,0,12,2.1);
   g.restore();
  }
 }
 // Roof and facade bounds in the same 800 × 448 space as the street map.
 // A district (notably the repair yard) can be wider than its main building.
 const sites={3:[342,158,17,20],6:[140,149,24,25],1:[228,81,39,34],4:[412,76,45,40],5:[478,50,38,33],7:[534,145,34,25],10:[216,173,35,34]};
 // Pick a finished dwelling. The north-slope lots can be mid-demolition.
 function site(z,d){
  const base=nativeSite(z,d);return base?[base[0],base[1]+96,base[2],base[3]]:base
 }
 function nativeSite(z,d){
  if(z!==6||!d?.blocks28)return sites[z];
  const r=d.blocks28.renew;
  for(const [i,x,y,h] of [[2,140,165,6],[1,92,141,4],[0,116,129,4]]){
   if(!r[i]||r[i]===7)return [x,y-(r[i]?h*4.5:14),23,r[i]?h*4.5+10:22]
  }
  return [92,96,23,22]
 }
 // Camera, exterior, dissolve, interior, reverse dissolve, exterior. The
 // newspaper clock owns the fades so speed changes and pauses stay in sync.
 function reel(clock,duration){
  const q=clamp(clock/duration);
  return clamp(Math.min((q-.21)/.18,(.85-q)/.18))
 }
 const motion={lead:.90,enter:1.04,exit:.94,tail:.70,change:.48};
 function marker(ctx,zone,opts,alpha){
  if(!opts.pixel||!opts.origin||alpha<=0||opts.still)return;
  const [x,y]=opts.origin,[,,ru,rv]=opts.site||site(zone),[sx,sy]=opts.pixel;
  const a=ru*sx,b=rv*sy,k=Math.max(1.25,Math.min(opts.w,opts.h)/340),leg=Math.min(a*.42,b*.42,k*12);
  ctx.save();ctx.globalAlpha=clamp(alpha);ctx.lineJoin='round';
  ctx.beginPath();
  for(const u of [-1,1])for(const v of [-1,1]){
   ctx.moveTo(x+u*(a-leg),y+v*b);ctx.lineTo(x+u*a,y+v*b);ctx.lineTo(x+u*a,y+v*(b-leg))
  }
  ctx.strokeStyle='#102d3ce6';ctx.lineWidth=k*2.7;ctx.stroke();
  ctx.strokeStyle='#ffe18a';ctx.lineWidth=k*1.35;ctx.stroke();ctx.restore()
 }
 function create(doc){
  const cache=[];
  function paint(ctx,zone,d,p,event,opts){
   const {w,h,night,t,still,top=0,bottom=0,origin,progress=1}=opts;
   const mix=clamp(progress);
   if(mix<=0)return;
   const e=mix*mix*(3-2*mix);
   const state=read(zone,d,p,event);
   if(!state)return;
   let entry=cache.find(a=>a.d===d&&a.event===state.event&&a.caption===state.caption);
   if(!entry){
    if(cache.length>=2)cache.shift();
    entry={d,event:state.event,caption:state.caption,sheets:[]};cache.push(entry)
   }
   const sheet=n=>entry.sheets[+n]??=draw(state,d,n,doc);
   const originX=origin?.[0]??w*.5,originY=origin?.[1]??h*.5;
   const scale=Math.min(w/W*.994,(h-bottom-top)/H);
   const left=(w-W*scale)*.5+(bottom>0?Math.min(w*.046,(w-W*scale)/2):0);
   const y=top+(h-bottom-top-H*scale)*.5;
   const s=scale*(.44+.56*e);
   const x0=left*e+(originX-W*s*.5)*(1-e),y0=y*e+(originY-H*s*.54)*(1-e);
   ctx.save();ctx.globalAlpha=e;
   ctx.fillStyle='rgba(9,28,44,.64)';ctx.fillRect(0,0,w,h);
   ctx.translate(x0,y0);ctx.scale(s,s);
   ctx.fillStyle='#051e29a1';ctx.beginPath();
   for(const v of [[11,228],[188,134],[439,254],[262,354]])ctx.lineTo(...v);
   ctx.closePath();ctx.fill();
   ctx.imageSmoothingEnabled=true;
   if(night<.9995)ctx.drawImage(sheet(false),0,0,W,H);
   if(night>.0005){ctx.globalAlpha=e*(night>=.9995?1:night);ctx.drawImage(sheet(true),0,0,W,H)}
   ctx.globalAlpha=e;
   if(zone===1&&state.limited)ctx.globalAlpha*=1-night;
   accentFrame(ctx,state,t,still);
   ctx.restore()
  }
  // Only a year-to-year dissolve needs a snapshot. All other transitions use
  // the live cutaway and preserve the map anchor in both directions.
  let last=null,out=null,entered=0,leaving=0,moving=false;
  function layer(ctx,frame){
   const {zone,d,p,event,opts}=frame,{split,w,h}=opts;
   if(!split){paint(ctx,zone,d,p,event,opts);return}
   const edge=Math.round(w*split.fraction);
   for(const left of [false,true]){
    ctx.save();ctx.beginPath();ctx.rect(left?0:edge,0,left?edge:w-edge,h);ctx.clip();
    if(left)paint(ctx,zone,split.d,split.p,split.event,opts);
    else paint(ctx,zone,d,p,event,opts);
    ctx.restore()
   }
  }
  function depart(ctx,t,w,h){
   if(!out)return;
   const dt=t-leaving;
   if(out.frame){
    const {zone,d,p,event,opts}=out.frame;
    const progress=opts.progress*(1-clamp(dt/motion.exit));
    const hold=out.switching?0:motion.tail;
    if(dt>=motion.exit+hold){out=null;return}
    if(!out.switching)marker(ctx,zone,opts,Math.min(1-progress,(motion.exit+hold-dt)/.23));
    layer(ctx,{zone,d,p,event,opts:{...opts,t,progress}});
    return
   }
   const mix=clamp(dt/motion.change);
   if(mix>=1){out=null;return}
   ctx.save();ctx.globalAlpha=1-mix*mix*(3-2*mix);ctx.drawImage(out.sheet,0,0,w,h);ctx.restore()
  }
  function show(ctx,zone,d,p,event,opts){
   const {w,h,t,still,phase}=opts,active=has(zone,event)||has(zone,opts.split?.event),same=active&&last?.zone===zone;
   if(still){out=null;entered=-1}
   else if(last&&!same){
    // A scheduled scene has already folded back into its street before the cut.
    // A manual exit retraces the zoom all the way to the same building.
    out=last.opts.progress>0?{frame:last,switching:active}:null;
    leaving=t
   }else if(last&&same&&(last.d!==d||contextual(zone)&&last.event!==event)&&phase==null&&last.opts.progress>=1){
    const sheet=doc.createElement('canvas'),s=Math.min(1,1350/last.opts.w,1200/last.opts.h);
    sheet.width=Math.round(last.opts.w*s);sheet.height=Math.round(last.opts.h*s);
    const copy=sheet.getContext('2d');copy.scale(s,s);layer(copy,last);
    depart(copy,t,last.opts.w,last.opts.h);
    leaving=t;out={sheet}
   }
   if(active){
    if(!same&&!still)entered=t;
    if(out?.frame)out.switching=true;
    const progress=still?1:phase??clamp((t-entered-motion.lead)/motion.enter);
    last={zone,d,p,event,opts:{...opts,progress}};
    if(!opts.split)marker(ctx,zone,opts,Math.min(1,(1-progress)*1.5));
    layer(ctx,last)
   }else last=null;
   depart(ctx,t,w,h);
   moving=!!out||!!(last&&last.opts.progress<1);
   return active||!!out
  }
  return {paint,show,moving:()=>moving,clear(){cache.length=0;last=out=null;moving=false}}
 }
 return {draw,read,at,create,has,choices,contextual,site,reel,motion,W,H}
})();
if(typeof module==='object')module.exports=Rooms27;
