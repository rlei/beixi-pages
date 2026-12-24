// Display time is separate from simulated time. Hidden frames do not advance it.
const Clock10=(()=>{
 let seconds=4,mode=0;
 function settings(){
  const p=seconds%48,s=x=>x*x*(3-2*x);
  if(mode===1)return [0,0,'白天'];
  if(mode===2)return [1,0,'夜晚'];
  if(p<10){const z=s(p/10);return [1-z,-Math.sin(Math.PI*z),'清晨']}
  if(p<23)return [0,0,'白天'];
  if(p<34){const z=s((p-23)/11);return [z,Math.sin(Math.PI*z),'黄昏']}
  return [1,0,'夜晚'];
 }
 function change(){mode=(mode+1)%3}
 function label(){return (mode?'固定':'自动')+' · '+settings()[2]}
 function step(dt){if(!mode)seconds=(seconds+Math.min(.2,Math.max(0,dt)))%48}
 // The two depth-tested renders use identical vehicle positions and water phase.
 // Blend the lamplight, night bus, water reflections and windows continuously.
 function create(d){
   let day,night,spare;
   return (out,t)=>{
    const [dark,tint]=settings();
    if(dark<.0005){(day??=NorthInlet.build(d,false))(out,t);return}
    if(dark>.9995){(night??=NorthInlet.build(d,true))(out,t);return}
    spare??=new Uint32Array(out.length);
    (day??=NorthInlet.build(d,false))(out,t);
    (night??=NorthInlet.build(d,true))(spare,t);
    const rise=Math.max(0,-tint),set=Math.max(0,tint);
    let at=0;
    for(let b=0;b<50;b++){
      const left=Math.round((rise*(1.18-b*.016)+set*(.38+b*.016))*35);
      const blue=Math.round(15*rise-18*set),g=Math.round(5*rise-5*set);
      for(let y=0;y<448;y++){
       at=y*800+b*16;
       for(let i=at;i<at+16;i++){
        const a=out[i],v=spare[i],w=dark,h=1-w;
        const rr=Math.min(255,(a&255)*h+(v&255)*w+left);
        const gg=Math.min(255,Math.max(0,(a>>8&255)*h+(v>>8&255)*w+g));
        const bb=Math.min(255,Math.max(0,(a>>16&255)*h+(v>>16&255)*w+blue));
        out[i]=0xff000000|(bb<<16)|(gg<<8)|rr;
       }
      }
    }
   }
 }
 return {settings,change,label,step,create};
})();

'use strict';
// Observations refer only to the current or a previous turn. This renderer has no write access to the game.
const CityLens91=(()=>{
 const zones=[
  ['码头','第七码头',548,238],['技校','北汐技校',218,83],['河岸','西岸地块',115,228],
  ['商街','钟楼商街',305,140],['市政','市政广场',412,89],['银行','银行街',473,38],
  ['居民区','北坡旧里',110,127],['机修厂','机修厂区',498,141],['仓储','物流园',368,210],
  ['渡口','南堤渡口',269,341],['诊所','街坊诊所',207,188],['交通','跨海大桥',715,123]
 ];
 const findZone=(x,y)=>zones.map(([, ,a,b],i)=>[i,(x-a)**2+(y-b)**2]).sort((a,b)=>a[1]-b[1])[0][0];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');if(reduced.matches)Clock10.change();
 const dayText=()=>Clock10.label();
 const when=b=>b.opening?'2030 年初':b.year+' 年'+(b.pending?' · 选前':'末');
 const R=Math.round;
 const high=(b,x,y,z)=>b>.74?x:b>.4?y:z;
 const menu=(b,prev)=>{
  if(b.opening)return [0,'第七码头开工了'];
  if(b.failed&&!prev.failed)return [5,'外地银行接管了柜台'];
  if(b.stage!==prev.stage)return [4,['市府收回预算权','市府开始重整','预算交由托管组'][b.stage]];
  if(b.bus!==prev.bus)return [11,b.bus?'末班车恢复了':'夜班车提前收班'];
  if(b.serviceQuality<60&&prev.serviceQuality>=60)return [10,'社区诊所提前关门'];
  if(b.force)return [6,'林家的房子被迫出售'];
  if(b.year===2030)return [0,['无人吊机进港','吊机旁留着人工班','老吊机仍在运转'][b.auto]];
  if(b.year===2031)return b.school?[1,'技校开放免费实训']:b.apprenticeship?[7,'机修厂招收学徒']:[3,'过渡津贴发到街坊手里'];
  if(b.year===2032)return [2,['西岸待建','河岸改作合作住房','沿岸建起商品房',b.road?'货车走上西岸专道':'西岸改作货运站'][b.land]];
  if(b.year===2033)return b.train?[8,'货运专线通车']:b.channel?[0,'深水航道开通']:[0,b.routeWin===1?'主航线留在北汐':'主航线去了邻港'];
  if(b.year===2034&&b.students)return [1,'又有一批居民去学技术'];
  if(b.route&&!prev.route)return [9,'工人出发去邻港'];
  if(b.union&&!prev.union)return [7,'工人签下集体合同'];
  if(b.coop&&!prev.coop)return [7,'合作社开门了'];
  if(b.year===2037)return [6,b.owner?'林家拿到了钥匙':b.linBoard?'林家暂时借住':'林家继续租住'];
  if(b.year===2038&&b.loan>0)return [5,'港企借到了改造款'];
  if(b.year===2039)return [7,b.repair<0?'装卸交给外包队':b.repair===2?'合作社接下港企订单':'港企留住了技工'];
  if(b.year===2040)return [0,b.craneBoat?'浮吊进了锚地':b.routeWin>0?'船东签了长约':'长约没能续上'];
  if(b.closed&&!prev.closed)return [7,'港企进入重整'];
  if(b.blocks>prev.blocks)return [6,'北坡盖起了新住宅'];
  if(b.sheds>prev.sheds)return [8,'码头边添了仓库'];
  if(b.level>prev.level)return [5,'银行收紧了贷款'];
  if(b.sales>0&&b.sales>prev.sales)return [6,'街坊又有人卖房还债'];
  if(b.shops!==prev.shops)return [3,b.shops>prev.shops?'商街多了开门的铺子':'商街又有店铺落闸'];
  if(b.abroad>prev.abroad+2)return [9,'去邻港的人多了'];
  if(b.berthed!==prev.berthed||Math.abs(b.cargo-prev.cargo)>=5)return [0,b.cargo>prev.cargo?'码头比去年忙':'码头闲了些'];
  if(b.jobs!==prev.jobs)return [7,b.jobs>prev.jobs?'码头增加了岗位':'码头减少了岗位'];
  return [3,high(b.foot,'商街又热闹起来','街坊陆续出门','商街冷清')];
 };
 function describe(i,d,p){
  const n=zones[i][1],q=d.serviceQuality;
  const lin=d.year<2037?'':d.force?'林家被迫卖房。'+(d.unexpected?'这一年还有 '+d.unexpected+' 万意外开支。':'')+(d.linBad?'家里有过破产记录。':'年末还剩 '+d.linCash+' 万，没破产。'):d.owner?'林家仍住在自家房子里。':(d.sold?d.sold+' 年卖房后，':'')+(d.linBoard?'林家暂时借住。':'林家在外租住。');
  const text=[
   [d.robots===0?'人工装卸':d.robots<d.cranes?'人机混合装卸':'无人吊机作业',
    '运力 '+d.cap+' 万吨，实际运走 '+d.cargo+' 万吨。'+(d.waiting?'需求超过了运力，外海有船在等。':d.cargo<.65*d.cap?'货源跟不上，部分泊位空着。':d.nightShift?'码头又开了夜班。':d.routeWin<0?'主航线转去了邻港。':'航道畅通。')],
   [q<60?'晚课停开':d.school?'免费实训':d.apprenticeship?'企业带徒':'自费进修',
    (q<60?'市里的修缮款不够，晚课停了。':d.school?'市府负担学费。':d.apprenticeship?'厂里提供带薪工位。':'进修要自己筹学费。')+(d.opening?'操场旁的旧教室还在。':'今年有 '+d.students+' 户街坊在进修。')],
   [['旧仓库','合作住房','临海商品房',d.road?'货运专用道':'货运中转站'][d.land],
    ['宿舍旁还有空地，住房和货运都想用。','合作住房降低了首付门槛，建设费由市政府承担。','市政府收到了卖地款，连小户型的首付也涨了。','港企多了周转空间，原地没有再建住宅。'][d.land]+'小户型市价 '+d.home+' 万。'],
   [high(d.trade,'生意兴隆','还在营业','空铺渐多'),'消费指数 '+d.spend+'。'+(d.spend<90?'人们缩减开销，街边小摊也少了。':d.spend>108?'街坊有了余钱，沿街摊贩跟着多了。':'码头活多，工人有钱下馆子，街上的生意也就好些。')],
   [['市议会编列预算','财政重整','预算托管'][d.stage],
    (d.fund<0?'市政府欠债 '+(-d.fund)+' 万。':'市财政结余 '+d.fund+' 万。')+(q<60?'校舍和诊所都在削减开支。':q<77?'夜班公交减班，亮着的路灯也少了。':q<86?'街区修缮得往后排。':'路灯和公园照常维护。')],
   [d.failed?'外地银行接管':d.foreign?'外地入股':['正常放款','贷款审核更严','银行下调贷款额度'][d.level],
    (d.bankPolicy<0?'本地银行同时为住宅和港企提供贷款。':d.failed?'原股东已失去股份。':d.foreign?'贷款审批交给外地总行。':d.bankPolicy===0?'市政府曾给本地银行注资。':'本地股东承担了增资。')+(d.level>0?'银行放款更谨慎，家庭和企业都受影响。':'银行还在正常放款。')],
   [high(d.occ,'住户密集','有人搬走','空屋成排'),
    lin+'人口指数 '+d.pop+'。'+(d.opening?'工人家庭聚居在靠近技校的北坡。':'今年 '+d.bankrupt+' 户街坊破产，'+d.sales+' 套住房被迫出售。')+(d.blocks>0&&d.occ<.6?'新楼还在，住户却少了。':'')],
   [d.closed?'港企经历重整':d.repair===-1?'外包装卸':d.repair===2?'合作社接单':d.coop?'合作社开业':d.repair===1?'本地检修':'港口工场',
    '本港有 '+d.jobs+' 个岗位。'+(d.repair===-1?'外包加快了扩容，也撤掉了本地岗位。':d.repair===2?'本地合作社分到了维修订单。':d.apprenticeship?'企业给学徒留了实训工位。':d.coop?'工人合伙盘下了门面。':d.auto===0?'自动化设备减少了对装卸人手的需求。':'订单多，码头就多叫些人来干活。')],
   [d.train?'专线接入':d.flow>.71?'堆场繁忙':d.flow<.25?'库房闲置':'仓库周转',
    (d.sheds?'港口扩建后，仓库也多了。':'旧库房旁留着几处空地。')+(d.cargo<d.peak*.7?'货量低于往年高点，空出来的仓库还在。':d.train?'货运专线分担了进港车流。':'货运量越大，堆场里的货箱和卡车越多。')],
   [d.abroad>=6?'跨港通勤繁忙':'客轮往返',d.opening?'南堤的船通往邻港。':'今年有 '+d.abroad+' 户街坊去外港工作。'+(d.route?'工人此前开辟过跨港的门路。':'船班随通勤需求变化。')],
   [q<60?'缩短门诊':q<86?'延后修缮':'照常开诊',
    q<60?'市政支出削减，诊所缩短了开门时间。':q<86?'门诊还开着，修缮款得再等一等。':'市里还负担得起诊所的日常维护。'],
   [d.bus?'夜班车照常开':'末班车提前',
    (d.bus?'晚班工人还能搭车回家。':'夜班工人的通勤费更高了。')+(d.trucks>p.trucks?'进港路上多了运货车。':d.foot<.4?'街上来往的车也少了。':'进港货车看订单，城里的车流看就业和消费。')]
  ][i];
  return {title:n+' · '+text[0],body:text[1]};
 }
 const lensIcon='<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M12 12l6 6M5 8h6M8 5v6"/></svg>';
 const svg=(path)=>'<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="'+path+'"/></svg>';
 const artIcon=svg('M2 3h16v14H2z M2 13l4-4 4 4 3-3 5 5 M12 7h3');
 const canvas='<canvas width="800" height="448" role="img"></canvas>';
 const pin='<span class="pin91" aria-hidden="true"></span>';
 function locate(el,zone){
  const [, ,x,y]=zones[zone];el.style.left=x/8+'%';el.style.top=y/4.48+'%';
 }
 const photo=(night)=>'<button type="button" class="light91">'+dayText(night)+'</button>';
 let night=false,mini=null;
 const clock=()=>reduced.matches?3:performance.now()/1000;
 function animator(el,voices){
  const ctx=el.getContext('2d',{alpha:false}),out=ctx.createImageData(800,448),rgba=new Uint32Array(out.data.buffer);
  let fn=null,visible=true,last=0,stopped=false,raf=0;
  function paint(dt=0){
   if(!reduced.matches)Clock10.step(dt);
   const b=el.closest('.glance91,.scope91')?.querySelector('.light91');
   if(b){
    const text=Clock10.label();if(b.textContent!==text)b.textContent=text;
    b.setAttribute('aria-label',text+'，点按切换自动、固定白天或夜晚');
   }
   fn(rgba,clock());ctx.putImageData(out,0,0);voices?.tick(dt)}
  function tick(now){
   if(stopped||!el.isConnected)return;
   if(!reduced.matches&&visible&&!document.hidden&&now-last>77&&(!document.querySelector('dialog[open]')||el.closest('dialog[open]'))){const dt=last?(now-last)/1000:0;last=now;paint(dt)}
   raf=requestAnimationFrame(tick);
  }
  const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(es=>{visible=es[0].isIntersecting}):null;
  io?.observe(el);raf=requestAnimationFrame(tick);
  return {show(d){fn=Clock10.create(d);el.setAttribute('aria-label',when(d)+'的北汐，'+d.berthed+' 艘货船靠泊，'+d.waiting+' 艘等候。'+(d.bus?'夜班公交正常。':'末班车提前。'));paint()},stop(){stopped=true;cancelAnimationFrame(raf);io?.disconnect();fn=null}};
 }
 function panel(){
  return '<div class="scope91"><div class="viewport91"><div class="plane91">'+canvas+pin+'</div></div>'+
   '<div class="tools91"><b class="year91"></b>'+photo(night)+'<button class="zoomout91" aria-label="缩小地图">−</button><button class="scale91" aria-label="还原全图">1×</button><button class="zoomin91" aria-label="放大地图">＋</button></div>'+
   '<div class="time91"><button class="prev91">上年</button><input type="range" min="0" aria-label="回看年份" step="1"><button class="next91">下年</button><button class="play91">播放</button></div>'+
   '<div class="choice91">'+zones.map(([n],i)=>'<button data-spot="'+i+'">'+n+'</button>').join('')+'</div>'+
   '<div class="where91" aria-live="polite"><b></b><p></p></div><div class="legend91"></div></div>';
 }
 function explorer(root,seq,initial,focus,story,fromVoice){
  const voices=story?HarborVoices.show(root,story,reduced,true):null;
  const comments=story?HarborVoices.list(root,story,(i,j)=>{
   stop();zone=i;zoom=1;inspect(true);voices.focus(j);
   root.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
  }):null;
  if(fromVoice!=null)voices?.focus(fromVoice);
  const get=k=>root.querySelector(k),slider=get('input'),plane=get('.plane91'),vp=get('.viewport91'),cv=get('canvas'),anim=animator(cv,voices);
  let idx=initial,zone=focus,zoom=1,dx=0,dy=0,drag=null,interval=0;
  const restrict=(v,max)=>Math.max(-max,Math.min(max,v));
  function speech(){
   if(!voices)return;
   comments.hidden=!!interval||idx!==seq.length-1;
   voices.enable(!comments.hidden&&zoom===1);
  }
  function recenter(snap){
   speech();
   if(snap){dx=(.5-zones[zone][2]/800)*zoom;dy=(.5-zones[zone][3]/448)*zoom}
   dx=restrict(dx,(zoom-1)/2);dy=restrict(dy,(zoom-1)/2);
   plane.style.setProperty('--marker91',1/zoom);
   plane.style.transform='translate('+dx*100+'%,'+dy*100+'%) scale('+zoom+')';
   get('.scale91').textContent=zoom+'×';get('.zoomout91').disabled=zoom<=1;get('.zoomin91').disabled=zoom>=4;
   vp.classList.toggle('zoomed',zoom>1);
  }
  function inspect(snap=false){
   const b=seq[idx],p=seq[idx-1]||b,{title,body}=describe(zone,b,p);
   get('.where91 b').textContent=title;get('.where91 p').textContent=body;
   get('.legend91').textContent='靠泊 '+b.berthed+' 艘 · 等候 '+b.waiting+' 艘　船车、店铺和灯光按本局数据示意';
   locate(get('.pin91'),zone);
   root.querySelectorAll('[data-spot]').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===zone)));
   recenter(snap);
  }
  function update(){
   const b=seq[idx];slider.max=seq.length-1;slider.value=idx;slider.disabled=seq.length<=1;
   slider.setAttribute('aria-valuetext',when(b));get('.prev91').disabled=!idx;get('.next91').disabled=idx===seq.length-1;
   get('.play91').disabled=seq.length<=1;get('.year91').textContent=when(b);get('.light91').textContent=dayText(night);
   anim.show(b);inspect();
  }
  function stop(){clearInterval(interval);interval=0;speech();get('.play91').textContent='播放';get('.play91').setAttribute('aria-pressed','false')}
  function step(n){stop();idx=Math.max(0,Math.min(seq.length-1,n));update()}
  get('.prev91').onclick=()=>step(idx-1);get('.next91').onclick=()=>step(idx+1);
  slider.oninput=()=>step(+slider.value);
  get('.play91').onclick=()=>{
   if(interval){stop();return}
   if(idx===seq.length-1)step(0);
   get('.play91').textContent='暂停';get('.play91').setAttribute('aria-pressed','true');
   interval=setInterval(()=>{if(document.hidden)return;idx++;update();if(idx>=seq.length-1)stop()},1250);speech();
  };
  get('.light91').onclick=()=>{Clock10.change();update()};
  for(const [name,n] of [['zoomout',-1],['zoomin',1],['scale',0]])get('.'+name+'91').onclick=()=>{
   zoom=n?Math.max(1,Math.min(4,zoom+n)):1;recenter(true);
  };
  root.querySelectorAll('[data-spot]').forEach((el,i)=>el.onclick=()=>{zone=i;inspect(true)});
  vp.onpointerdown=e=>{
   if(drag||e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,id:e.pointerId,dx,dy,moved:false,voice:e.target.closest("[data-voice]")?.dataset.voice};vp.setPointerCapture(e.pointerId);
  };
  vp.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;if(Math.abs(x)+Math.abs(y)>6)drag.moved=true;
   if(zoom>1&&drag.moved){dx=drag.dx+x/vp.clientWidth;dy=drag.dy+y/vp.clientHeight;recenter(false)}
  };
  vp.onpointerup=e=>{
   if(e.pointerId!==drag?.id)return;
   if(!drag.moved&&drag.voice!=null&&story){const j=+drag.voice;zone=story.quotes[j].zone;inspect();voices.focus(j)}
   else if(!drag.moved){const r=cv.getBoundingClientRect();zone=findZone(800*(e.clientX-r.left)/r.width,448*(e.clientY-r.top)/r.height);inspect()}
   drag=null;
  };
  vp.onlostpointercapture=vp.onpointercancel=()=>drag=null;
  try{update()}catch(err){anim.stop();voices?.close();throw err}
  return {close(){stop();anim.stop();voices?.close()},load(list){stop();seq=list;idx=Math.min(idx,seq.length-1);update()}};
 }
 function showFull(list,focus,initial=list.length-1,review=false,story=null,fromVoice=null){
  const dlg=document.createElement('dialog');
  dlg.className='lens91';dlg.setAttribute('aria-label','北汐街区地图');
  dlg.innerHTML='<div class="top91"><b>北汐街区</b><button type="button" aria-label="关闭地图">关闭</button></div>'+panel();
  if(review)dlg.querySelector('.top91 b').textContent='北汐 · 2030—2061';
  document.body.append(dlg);
  let ui;
  try{
   dlg.showModal();
   ui=explorer(dlg,list,initial,focus,story,fromVoice);
  }catch(err){
   dlg.remove();
   throw err;
  }
  dlg.querySelector('.top91 button').onclick=()=>dlg.close();
  dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
  dlg.onclose=()=>{ui.close();dlg.remove();mini?.refresh()};
 }
 // Use the very same timeline as the open letter, even when reading an
 // archived ending over a different, unfinished campaign.
 function review(h,tail,year){
  const list=[CityState91.start(),...cityRows9(h,tail)].map(CityState91.view);
  const at=year?list.findIndex(b=>!b.opening&&b.year===year):list.length-1;
  if(at<0)throw Error('Missing map year');
  showFull(list,year?6:0,at,true);
 }
 function unmount(){mini?.stop();mini=null}
 function mount(el,h,phase,question=null){
  unmount();if(!el)return;
  const raw=cityRows9(h);if(raw.length&&h.s.pending9)raw.at(-1).pending=true;
  const seq=[CityState91.start(),...raw].map(CityState91.view);
  const b=seq.at(-1),prev=seq.at(-2)||b;
  let [zone,headline]=menu(b,prev);
  if((phase==='result'||phase==='handoff')&&b.year===2033&&b.stage===0&&b.bus) [zone,headline]=h.s.votes[0].winner?[0,'备用泊位开放']:[4,'社区增设了工作岗位'];
  if(phase==='vote'&&b.year===2033)[zone,headline]=[5,['市政府给银行注资','银行股东补钱','外地银行入股'][b.bankPolicy]];
  const map=el.querySelector('.mini91');
  const storyVoices=question?HarborVoices.prepare(question,b,prev,zones):null;
  const voices=storyVoices?HarborVoices.show(el,storyVoices,reduced):null;
  const cv=map.querySelector('canvas'),anim=animator(cv,voices);
  const pinEl=map.querySelector('.pin91');locate(pinEl,zone);pinEl.hidden=!!b.opening;
  const light=el.querySelector('.light91'),flip=el.querySelector('.flip91'),story=el.querySelector('.story91');
  const refresh=()=>{light.textContent=dayText(night);anim.show(b)};
  const title=map.querySelector('.head91');title.textContent=headline;
  map.setAttribute('aria-label','放大北汐地图，'+headline+(storyVoices?'。可查看街坊的心声':''));
  map.onclick=e=>{
   const node=e.target.closest('[data-voice]'),i=node?+node.dataset.voice:null;
   const spot=i==null?zone:storyVoices.quotes[i].zone;
   showFull(seq,spot,seq.length-1,false,storyVoices,i)
  };
  light.onclick=()=>{Clock10.change();refresh()};
  if(flip)flip.onclick=()=>{
   const toScene=story.hidden;story.hidden=!toScene;map.hidden=light.hidden=toScene;
   flip.innerHTML=toScene?lensIcon+'地图':artIcon+'插画';flip.setAttribute('aria-pressed',String(toScene));
   el.classList.toggle('storyOn',toScene);
  };
  mini={refresh,stop(){anim.stop();voices?.close()}};refresh();
 }
 function markup(art=''){
  return '<div class="glance91"><button type="button" class="mini91">'+canvas+pin+'<span class="byline91"><b class="head91"></b><span>'+lensIcon+'放大</span></span></button>'+
   (art?'<div class="story91" hidden>'+art+'</div><button class="flip91" aria-label="切换插画和城市地图" aria-pressed="false">'+artIcon+'插画</button>':'')+photo(night)+'</div>';
 }
 function standalone(root){
  const samples=['BX9-4RGVT-BAABCCC-BAAADB-BAAABA','BX9-4RGVG-AAACCAC-CACABA-CBBACB','BX9-4RGZW-AAABCAB-BCCBBA-BBACCB'];
  function getSeries(code){
   const h=replayCode(code);if(h.z)return [CityState91.start(),...cityRows9(h,h.z.r)].map(CityState91.view);
   const o=Ward82.pack(h);
   return [CityState91.start(),...cityRows9(h,createKernel82()(o,'E',o.tail,{detail:true}))].map(CityState91.view);
  }
  let series=null;
  const status=document.getElementById('status'),tabs=document.getElementById('routes');
  if(/^#BX(?:91?|111?|13|14|15|16)-/.test(location.hash)){
   try{series=getSeries(location.hash.slice(1));status.textContent='本局年表';tabs.hidden=true}
   catch{status.textContent='未能读取存档 · 这里展示示例'}
  }
  root.innerHTML=panel();
  const url=new URLSearchParams(location.search);
  const mark=series?.findIndex(b=>b.year===Number(url.get('year'))&&!b.opening);
  const viewer=explorer(root,series||getSeries(samples[0]),series?(mark>0?mark:series.length-1):12,series&&url.get('area')==='home'?6:0);
  Array.from(tabs.children).forEach((el,i)=>el.onclick=()=>{
   for(const btn of tabs.children)btn.setAttribute('aria-pressed',String(btn===el));
   viewer.load(getSeries(samples[i]));
  });
 }
 return {markup,mount,unmount,standalone,review};
})();
