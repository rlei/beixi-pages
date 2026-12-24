'use strict';
// Snapshots are read-only. Browsing, comparing scenes and camera movement do not touch the simulation.
// A single accessible thought follows the same shopper at any crop or zoom.
// Hide it during comparisons, scene wipes, indoor shots and off-screen pans.
function streetThought(host){
 const el=document.createElement('span');
 el.className='streetThought';el.hidden=true;host.append(el);
 let last=null;
 function hide(){if(!el.hidden)el.hidden=true;last=null}
 function show(d,p,project){
  if(last===d&&!el.hidden)return;
  const quote=Lives27.streetTalk(d,p);
  if(!quote)return hide();
  const [x,y]=project(...Bay27.speaker(d)),w=host.clientWidth,h=host.clientHeight;
  if(x<12||x>w-12||y<16||y>h-9)return hide();
  if(el.textContent!==quote.line)el.textContent=quote.line;
  el.hidden=false;
  const width=el.offsetWidth,height=el.offsetHeight;
  const left=Math.round(Math.max(6,Math.min(w-6-width,x-17)));
  const below=y<height+28;
  if(width>w-12||below&&y+height+40>h)return hide();
  el.classList.toggle('below',below);
  el.style.left=left+'px';
  el.style.top=Math.round(below?y+33:y-height-22)+'px';
  el.style.setProperty('--tip',Math.round(Math.max(12,Math.min(width-12,x-left)))+'px');
  last=d
 }
 return {show,hide}
}
const Seasons26=(()=>{
 const places=Lives27.sites,cap=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),ease=t=>t*t*(3-2*t);
 const titleIcon='<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" shape-rendering="crispEdges"><path fill="#f3edd2" d="M12 9h8v8h2v8h2v2H8v-2h2v-8h2zM5 10h4v2H5zm18 0h4v2h-4z"/><path fill="#ef7450" d="M15 1h2v3h3v2h3v3H9V6h3V4h3zm-4 14h10v4H11zm-1 8h12v3H10z"/><path fill="#153547" d="M14 9h4v5h-4z"/><path fill="#ffc94e" d="M15 10h2v3h-2z"/><path fill="#79cec1" d="M2 28h8v-1h5v2h6v-2h6v1h4v2h-5v-1h-4v2h-8v-2h-3v1H2z"/></svg>';
 const glyph={pause:'M6 4h4v16H6zm8 0h4v16h-4z',play:'M6 3l15 9-15 9z',night:'M20 15.4A9.2 9.2 0 0 1 8.6 4 9.3 9.3 0 1 0 20 15.4Z',split:'M2 4h8v16H2zM12 2h2v20h-2zM16 4h6v2h-4v12h4v2h-6z',grid:'M2 2h8v8H2zm12 0h8v8h-8zM2 14h8v8H2zm12 0h8v8h-8z'};
 const ico=k=>'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+glyph[k]+'"/></svg>';
 const sun=Bay27.solar;
 let session=null,speed=2,skipYears=false;
 function close(call=true){
   const r=session;if(!r)return;session=null;
   cancelAnimationFrame(r.frame);r.clean();r.page.remove();document.body.style.overflow=r.old;
   if(call)r.finish?.();
 }
 function open({rows,at=0,tail=false,finish,demos=null,replay=false}){
  close(false);
  const all=!!demos||replay,one=!all&&!tail;
  if(one&&skipYears){finish();return}
  const page=document.createElement('section'),r={page,finish,old:document.body.style.overflow,clean:()=>{}};
  session=r;page.className='roll27'+(demos?' gallery27':'');page.lang='zh-CN';
  page.setAttribute('aria-label','北汐年景');page.setAttribute('role','dialog');page.setAttribute('aria-modal','true');
  const btn=(k,label,title='')=>'<button type="button" class="'+k+'27" data-action="'+k+'" '+(title?'aria-label="'+title+'"':'')+'>'+label+'</button>';
  page.innerHTML='<div class="frame27"><div class="mast27"><div class="brand27">'+titleIcon+'北汐年景</div>'+
   (demos?'<nav class="tabs27" aria-label="选择一局">'+demos.map((d,i)=>'<button data-case="'+i+'">'+d.name+'</button>').join('')+'</nav><a href="./" class="go27">进入正式版</a>':
    '<span class="chapter27">'+(one?'这一年的北汐':tail?'二十六年后':'城市回顾')+'</span>'+btn('done',one?'继续游戏':tail?'跳过尾声':'回到游戏'))+'</div>'+
   '<div class="scene27"><div class="window27"><canvas class="view27" aria-label="北汐动态街景"></canvas>'+
   '<div class="loc27"><b></b><span></span></div><div class="phase28" hidden></div><div class="tools27">'+btn('area',ico('grid')+'街区')+btn('lamp','夜景')+'</div>'+
   '<div class="split27" hidden><span></span><i></i><span></span><input type="range" min="5" max="95" value="50" aria-label="拖动对比两年的街景"></div>'+
   '<button class="atlas27" aria-label="点小地图固定街区"><canvas width="360" height="245"></canvas><i></i><b class="sitePin27" hidden></b></button>'+
   '<div class="areas27" hidden><div>选择一个街区，逐年查看变化</div>'+['跟随新闻','全城鸟瞰',...places.map(a=>a[0])].map((n,i)=>'<button data-place="'+(i-2)+'">'+n+'</button>').join('')+'</div></div>'+
   '<div class="paper27" aria-live="polite"><div class="byline27"><b></b><span></span>'+btn('payroll','岗位变化')+'<div class="issues27"></div></div><h2></h2><p></p><div class="ink27"><i></i></div></div></div>'+
   '<div class="deck27"><div class="buttons27">'+(one?btn('rerun','重看本年'):btn('prev','上一年'))+btn('run','暂停')+(one?'':btn('next','下一年'))+btn('speed','2×','切换播放速度')+
   '<span class="gap27"></span>'+btn('compare',ico('split')+'对比')+btn('follow','跟拍')+'</div>'+
   (one?'<label class="opt27"><input type="checkbox"> 这一局以后直接看选项</label>':
    '<div class="track27"><input class="seek27" type="range" aria-label="查看年份" step="1"><div class="marks27"></div></div>')+
   (demos?'<div class="caption27">'+btn('epilogue','看尾声')+'<span>街景按游戏数据绘制</span>'+btn('about','查看存档')+'</div><div class="source27" hidden></div>':'')+'</div></div><div class="account28" role="dialog" aria-modal="true" aria-label="港区岗位变化" hidden><div class="book28"><div class="bookTop28"><strong class="title28"></strong>'+btn('dismiss','关闭')+'</div><div class="accountBody28"></div></div></div>';
  document.body.style.overflow='hidden';document.body.appendChild(page);
  const el=q=>page.querySelector(q),ls=q=>[...page.querySelectorAll(q)];
  const canvas=el('.view27'),ctx=canvas.getContext('2d',{alpha:false}),mini=el('.atlas27 canvas'),mm=mini.getContext('2d',{alpha:false});
  const base=document.createElement('canvas');base.width=Bay27.W;base.height=Bay27.H;
  const renderBay=Bay27.surface(base,false,document),section=Rooms27.create(document);
  const seek=el('.seek27'),line=el('.split27'),divider=el('.split27 input'),area=el('.areas27'),paper=el('.paper27'),small=el('.atlas27');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let seq,lo,hi,pos=0,story=0,clock=0,seconds=0,camera,from,pan=0,zone=-2,paused=false,compare=false,done=false,cache=new Map(),prior=0;
  let change=null;
  let last=0,w=1,h=1,aspect=1,miniRefresh=-100,dirty=true,needsFit=true,wait=0;
  const note=el('.account28'),street=el('.phase28');
  const thought=streetThought(el('.window27'));
  let muted=false;
  try{muted=localStorage.getItem('beixi-north-voices-hidden')==='1'}catch{}
  let atShot=false,track=[],returning=false;
  function account(){
   const d=seq[pos],k=d.payroll,past=d.year>2038,fmt=n=>Math.round(n).toLocaleString('zh-CN');
   if(!k)return;
   const tr=(label,n,strong=false)=>'<div class="row28'+(strong?' total28':'')+'"><span>'+label+'</span><b class="'+(n<0?'minus28':'')+'">'+(n>0&&!strong?'+':'')+fmt(n)+'</b></div>';
   const until=Math.min(2038,d.year),pivot=seq[Math.min(pos,12)];
   const lead=past?'从 2038 年到现在，进一步自动化减少了 '+fmt(k.loss)+' 个岗位，同时新增 '+fmt(k.gain)+' 个技术岗位。':d.jobs>1000?'码头改造减少了部分用工，其他变化补回了这些岗位。':'装卸工、技术人员和配套服务的岗位都算在这里。';
   el('.accountBody28').innerHTML='<p>'+lead+'</p>'+tr('2027 年初',1000,true)+tr('首年设备改造和用工安排',k.start)+
    (until>2027?tr('后续决策、航线和订单',k.other):'')+(until>=2030?tr('选举后落实的就业承诺',k.elections):'')+
    tr('消费、货运等带动的配套服务',k.service)+tr(until+' 年末',pivot.jobs,true)+
    (past?tr('之后机器替代的岗位',-k.loss)+tr('新增的技术岗位',k.gain)+tr('之后的订单、服务及其他变化',k.after)+tr(d.year+' 年末',d.jobs,true):'')+
    '<p class="foot28">这里统计港区及配套岗位。游戏会把一些政策新增的岗位一直保留下去，可能高估长期就业。</p>';
   const n=d.metro?.north;if(n)el('.accountBody28').innerHTML+='<h3>全市 · 新增订单与消费</h3>'+tr('本地承接的设备订单',n.bought,true)+tr('新行业的外来订单',n.sales,true)+tr('居民当年支出',d.metro.consumption,true)+tr('降价带来的购买力',n.relief,true)+tr('实物消费估计',n.real,true)+'<p class="foot28">金额按基期万元计算。订单扣除了进口部件和未交付的部分。</p>';
   el('.title28').textContent=d.year+' 年 · 港区岗位';
  }
  function showBook(){
   paused=true;area.hidden=true;if(!timed())clock=Math.max(clock,3.5);status();account();note.hidden=false;el('.dismiss27').focus({preventScroll:true})
  }
  function closeBook(){
   note.hidden=true;el('.payroll27').focus({preventScroll:true})
  }
  function focused(){
   return (pos>12&&seq[pos].cut&&atShot)?seq[pos].cut:null
  }
  function stamp(k){
   const sub=indoor()?'':Lives27.stage(seq[k],visZone());
   const text=compare?'':sub, year=seq[k].year+' 年';
   if(el('.loc27 b').textContent!==year)el('.loc27 b').textContent=year;
   if(street.textContent!==text)street.textContent=text;
   street.hidden=!text
  }
  function target(dir){
    if(zone!==-2||compare)return cap(pos+dir,lo,hi);
    if(dir===1&&pos>=12)return seq.cuts.find(k=>k>pos)??hi;
    if(dir===-1&&pos>12)return [...seq.cuts].reverse().find(k=>k<pos)??(tail?Math.min(pos,seq.cuts[0]):12);
    return cap(pos+dir,lo,hi)
  }
  function showNext(dir){
   const k=target(dir);jump(k,0,paused);
  }
  // The cut list controls narration. In a skipped interval the camera can still
  // show the real intermediate state of the same parcel, without more headlines.
  function frames(){
   const cut=focused(),z=visZone();
   if(!cut||!cut.north&&!['new','renew','mill','derelict','vacant','shut','west'].includes(cut.key)||zone!==-2)return [];
   const start=Math.max(seq.cuts[cut.no-2]||12,pos-4);
   const path=[];let last='';
   for(let i=start;i<pos;i++){
     const stage=Lives27.stage(seq[i],z);
     if(stage&&stage!==last){last=stage;path.push(i)}
   }
   return path.length>1?path:[]
  }
  const headline=()=>focused()||seq[pos].stories[story],visZone=()=>zone===-2?headline().z:zone;
  // A deliberately pinned room can be followed year by year, even between
  // newspaper headlines. Normal storytelling keeps the original edit.
  // The actual headline wins during playback. When a room is pinned, look
  // up its story on the selected date, independently for each comparison pane.
  let occasions=[],occasion=0;
  function collect(){
   occasion=0;occasions=Rooms27.choices(zone,seq[pos])
  }
  const roomEvent=id=>zone===-2?headline():Rooms27.contextual(id)?occasions[occasion]||null:Rooms27.at(id,seq[pos]);
  const pinned=()=>all&&(Rooms27.has(zone)||Rooms27.contextual(zone));
  const duration=()=>pinned()&&!Rooms27.contextual(zone)?4.4:focused()?(headline().line.length>43?12:10):headline().weight>=90?13:headline().weight>=55?10:8;
  function fit(){
   thought.hide();
   const b=canvas.getBoundingClientRect(),scale=Math.min(2,window.devicePixelRatio||1,2400/Math.max(1,b.width),1480/Math.max(1,b.height));
   w=canvas.width=Math.max(2,Math.round(b.width*scale));h=canvas.height=Math.max(2,Math.round(b.height*scale));aspect=w/h;
   needsFit=false;dirty=true;camera=null;sectionSize=null
  }
  function destination(){
   let id=visZone();
   if(id===-1)return [400,272,Math.max(800,544*aspect)];
   let [,x,y,z]=places[id];
   if(indoor())[x,y]=Rooms27.site(id,seq[pos]);
   let width=Math.min(800,544*aspect,Math.max(z,aspect*164));
   if(id===14&&aspect<1.38)width=Math.min(width,Math.max(136,aspect*156))
   const hh=width/aspect;
   // Leave breathing room below the point of interest for the printed headline.
   if(w>h*1.35)y+=hh*.09;
   return [cap(x,width/2,800-width/2),cap(y,hh/2,544-hh/2),width]
  }
  function panTo(instant=false){
   const dest=destination();
   from=instant||reduce?dest:(camera||(indoor()?[400,272,Math.max(800,544*aspect)]:[400,272,Math.max(530,248*aspect)]));
   pan=instant||reduce?1:0;dirty=true;miniRefresh=-100;
  }
  function frameFor(k){
   if(!cache.has(k)){
    if(cache.size>=2){for(const key of cache.keys())if(key!==pos){cache.delete(key);break}}
    cache.set(k,Bay27.layers(seq[k]))
   }
   return cache.get(k)
  }
  // The clinic stop and the nursery are street scenes, not medical events.
  const indoor=()=>!(zone===-2&&headline()?.north)&&Rooms27.has(visZone(),roomEvent(visZone()))&&!(zone===-2&&visZone()===10&&/夜班车|公交|末班车|接送车|托儿所/.test(headline().title));
  let sectionSize=null,wasInside=false,manualView=false;
  // Keep the staging in script seconds. Accelerate every cue of an exterior
  // shot together, without changing the daylight cycle or manual controls.
  const timeScale=()=>indoor()?1:.75;
  const timed=()=>(zone===-2||pinned()&&Rooms27.contextual(zone))&&indoor()&&!compare&&!manualView&&!reduce;
  function fitSection(){
   const rect=canvas.getBoundingClientRect(),ratio=h/Math.max(rect.height,1),paperTop=paper.getBoundingClientRect().top;
   const overlap=Math.max(0,rect.bottom-paperTop);
   // On a phone the newspaper sits below the canvas. Wide screens leave
   // the lower left free, allowing the plinth to sit beside the newspaper.
   const top=(w/h>1.55?6:Math.max(6,el('.tools27').getBoundingClientRect().bottom-rect.top-10))*ratio;
   const bottom=overlap>0?Math.min(h*.45,overlap*ratio*(w/h>1.56?.88:1)):4*ratio;
   return {top,bottom}
  }
  // The moving room is in front of a dimmed 2400 × 1632 street raster.
  // Refresh that background less often, without throttling the arm joints or zoom.
  let backdrop=null,backdropTime=-1,backdropMode=-1;
  function paint(k,t,crop,current){
   const [x,y,a]=camera,hh=a/aspect;
   if(!indoor()||compare||backdrop!==seq[k]||t-backdropTime>=.2||backdropMode!==sun.mode){
    renderBay(frameFor(k),t);
    backdrop=seq[k];backdropTime=t;backdropMode=sun.mode
   }
   ctx.save();if(crop<1){ctx.beginPath();ctx.rect(0,0,Math.ceil(w*crop),h);ctx.clip()}
   ctx.fillStyle=sun.settings()[0]>.5?'#1a3954':'#3aa8aa';ctx.fillRect(0,0,w,h);
   ctx.imageSmoothingEnabled=a*3>w*1.1;ctx.drawImage(base,(.5-x/a)*w,(.5-y/hh)*h,800/a*w,544/hh*h);
   ctx.restore();
   if(current&&t-miniRefresh>.65){
    mm.imageSmoothingEnabled=true;mm.drawImage(base,0,0,mini.width,mini.height);miniRefresh=t;
   }
  }
  // Find an actual change in buildings and street furniture in the featured neighbourhood.
  // Ignore water, cars, workers and other moving pixels. No fabricated marker on quiet streets.
  function locate(){
   const a=cache.get(pos-1)?.staticPixels,b=cache.get(pos)?.staticPixels;
   if(!a||!b)return null;
   const [,x,y,z]=places[headline().z],rx=Math.min(z*.33,76);
   let best=0,bx,by;
   for(let v=Math.max(11,y-56);v<Math.min(533,y+48);v+=9){
    for(let u=Math.max(11,x-rx);u<Math.min(789,x+rx);u+=9){
     let score=0;
     for(let j=v-10;j<=v+10;j+=2)for(let i=u-10;i<=u+10;i+=2){
       const k=(j*Bay27.W+i)*3;if(a[k]!==b[k])score++
     }
     score*=1-Math.min(.85,((u-x)/rx)**2*.52+((v-y)/60)**2*.52);
     if(score>best){best=score;bx=u;by=v}
    }
   }
   return best<10?null:[bx,by]
  }
  function mark(){
   if(!change)return;
   const [x,y,a]=camera;
   const u=w*.5+(change[0]-x)*w/a,v=h*.5+(change[1]-y)*w/a;
   const q=w/a*(19+1.6*Math.cos(clock*3));
   if(u<q||v<q||u>w-q||v>h-q)return;
   ctx.save();ctx.globalAlpha=cap((clock-3.1)*2)*cap(6.8-clock);
   ctx.beginPath();
   for(let sx of [-1,1])for(let sy of [-1,1]){
    ctx.moveTo(u+sx*q,v+sy*q*.5);ctx.lineTo(u+sx*q,v+sy*q);ctx.lineTo(u+sx*q*.5,v+sy*q)
   }
   ctx.lineWidth=Math.max(4,w/320);ctx.strokeStyle='#17354aa8';ctx.stroke();
   ctx.lineWidth=Math.max(2,w/520);ctx.strokeStyle='#ffe598';ctx.stroke();ctx.restore()
  }
  function draw(){
   const dest=destination(),e=ease(pan);
   camera=(!camera||!from||pan>=1)?dest:from.map((x,i)=>x+(dest[i]-x)*e);
   const [x,y,a]=camera,b=a/aspect;
   Object.assign(el('.atlas27 i').style,{left:Math.max(0,100*(x-a*.5)/800)+'%',top:Math.max(0,100*(y-b*.5)/544)+'%',width:Math.min(100,a/8)+'%',height:Math.min(100,b/5.44)+'%'});
   // The old view and the new one use the same camera, lighting and animation time.
   const fraction=compare?+divider.value/100:ease(cap((clock-1.6)/1.8));
   if(indoor()&&!compare)paint(pos,seconds,1,true);
   else if(track.length>1&&clock<3.45&&!paused&&!compare&&!reduce&&zone===-2){
    const idx=track[Math.min(track.length-1,Math.floor(track.length*clock/3.45))];
    paint(idx,seconds,1,true);stamp(idx)
   }else if(compare){
    paint(pos,seconds,1,true);paint(prior,seconds,fraction,false)
   }else if(!reduce&&zone===-2&&fraction<1&&!paused){
    paint(pos-1,seconds,1,fraction===0);
    if(fraction>0){
     paint(pos,seconds,fraction,true);
     ctx.fillStyle='#ffe2a3';ctx.fillRect(Math.floor(w*fraction),0,Math.max(2,w/600),h)
    }
   }else paint(pos,seconds,1,true);
   if(indoor()||section.moving()||wasInside){
    const id=visZone(),d=seq[pos],p=Rooms27.site(id,d),event=roomEvent(id);
    sectionSize??=fitSection();
    const origin=p?[w*.5+(p[0]-x)*w/a,h*.5+(p[1]-y)*w/a]:undefined;
    const phase=timed()?Rooms27.reel(clock,duration()):compare?1:null;
    const split=compare?{fraction,d:seq[prior],p:seq[prior-1]||seq[prior],event:Rooms27.at(id,seq[prior])}:null;
    wasInside=section.show(ctx,indoor()?id:-1,d,seq[pos-1]||d,event,{w,h,t:seconds,night:sun.settings()[0],still:reduce,phase,origin,site:p,pixel:[w/a,w/a],split,...sectionSize})
   }
   if(clock>=3.45&&track.length){track=[];stamp(pos)}
   if(!indoor()&&!compare&&!reduce&&zone===-2&&clock>=3.1&&clock<6.8){
    if(change===undefined)change=locate();
    mark()
   }
   if(visZone()===3&&!muted&&!compare&&!wasInside&&!indoor()&&pan>=1&&
      (zone!==-2||paused||reduce||clock>=3.45)&&area.hidden&&note.hidden){
    thought.show(seq[pos],seq[pos-1],(u,v)=>[
     (.5+(u-x)/a)*canvas.clientWidth,(.5+(v-y)/b)*canvas.clientHeight])
   }else thought.hide();
   el('.ink27 i').style.transform='scaleX('+cap(clock/duration())+')';
   dirty=false
  }
  function status(){
   const ward=seq[pos].metro?.north?.projects?.some(a=>a.id===1&&a.phase>=4);
   const nameOf=z=>ward&&z===10?'北汐综合医院':places[z][0];
   el('[data-place="10"]').textContent=nameOf(10);
   const id=visZone(),d=seq[pos],local=zone>=0&&(paused||indoor()||pinned())?(roomEvent(id)||Lives27.local(d,seq[pos-1],zone)):null,c=local||headline(),place=id<0?'全城鸟瞰':nameOf(id);
   const cut=focused(),inTail=pos>12,which=cut?'尾声 '+cut.no+' / '+cut.of:'';
   sectionSize=null;
   const inside=indoor()?Rooms27.read(id,d,seq[pos-1]||d,roomEvent(id)):null;
   canvas.setAttribute('aria-label',inside?.caption||'北汐动态街景');
   small.classList.toggle('cutaway',!!inside);
   const pin=el('.sitePin27');pin.hidden=!inside;
   if(inside){
    const [sx,sy]=Rooms27.site(id,d);
    pin.style.left=sx/8+'%';pin.style.top=sy/5.44+'%'
   }
   stamp(pos);el('.payroll27').hidden=!d.payroll;
   if(tail)el('.chapter27').textContent=local?'逐年回看':which||'逐年回看';
   if(demos||replay){
    const control=el('.epilogue27');
    if(control)control.textContent=cut?'重看尾声':('看尾声 · '+seq.cuts.length+' 幕');
   }
   el('.loc27 b').textContent=d.year+' 年';el('.loc27 span').textContent=(zone===-2?'':'固定 · ')+place;
   el('.byline27 b').textContent=c.kind;el('.byline27 span').textContent=cut&&!tail&&!local?which:(zone===-2&&c.j!==undefined?'家中来信':nameOf(c.z));
   const board=local&&local.j==null&&inside&&([1,7,10].includes(id)||!d.stories.includes(local));
   el('.paper27 h2').textContent=board?inside.head:c.title;
   el('.paper27 p').textContent=board?inside.text:c.line;
   el('.issues27').innerHTML=local||cut||d.stories.length===1?'':d.stories.map((s,i)=>'<button data-news="'+i+'" aria-pressed="'+(i===story)+'" aria-label="第'+(i+1)+'条新闻">'+(i+1)+'</button>').join('');
   if(paused&&occasions.length&&!compare){
    const outside=occasion===occasions.length;
    const label=outside?(zone===6?'进屋':'进店'):occasions.length===1?'外景':(occasion+1)+'/'+occasions.length+' ›';
    const name=occasion+1===occasions.length?'查看街区外景':'查看'+occasions[outside?0:occasion+1].title;
    el('.issues27').innerHTML='<button data-action="occasion" class="occasion27" aria-label="'+name+'">'+label+'</button>'
   }
   el('.run27').innerHTML=ico(paused?'play':'pause')+(done?'重播':paused?'播放':'暂停');
   el('.speed27').textContent=speed+'×';
   el('.lamp27').innerHTML=ico('night')+['自动','白天','夜景'][sun.mode];
   el('.lamp27').title=['自动昼夜，点按固定为白天','固定白天，点按固定为夜晚','固定夜晚，点按恢复自动昼夜'][sun.mode];
   el('.compare27').innerHTML=ico('split')+(compare?'退出对比':pos>=6?'对比五年前':pos===1?'对比年初':'对比开局');
   el('.compare27').setAttribute('aria-pressed',String(compare));
   el('.follow27').textContent=zone===-2?'全城':'跟拍';el('.follow27').title=zone===-2?'查看全城':'恢复跟随新闻';
   ls('[data-place]').forEach(a=>a.setAttribute('aria-pressed',String(+a.dataset.place===zone)));
   line.hidden=!compare;
   if(compare){
     prior=Math.max(0,pos-5);el('.split27 span').textContent=prior?seq[prior].year+' 年末':'2027 年初';
     el('.split27 span:last-of-type').textContent=d.year+' 年末'
   }
   if(seek){
    seek.value=pos;seek.style.setProperty('--pos',(pos-lo)/Math.max(1,hi-lo)*100+'%');seek.setAttribute('aria-valuetext',d.year+' 年');
    el('.prev27').disabled=target(-1)===pos;el('.next27').disabled=target(1)===pos;
    el('.prev27').textContent=inTail&&zone===-2&&!compare?'上一幕':'上一年';
    el('.next27').textContent=pos>=12&&zone===-2&&!compare?'下一幕':'下一年';
    ls('[data-year]').forEach(a=>a.setAttribute('aria-pressed',String(+a.dataset.year===pos)));
   }
   dirty=true
  }
  function jump(k,n=0,fast=false){
   thought.hide();manualView=fast&&paused;pos=cap(k,lo,hi);story=n;atShot=!!seq[pos].cut;collect();change=undefined;clock=(fast||compare)?3.5:0;done=false;area.hidden=true;
   if(el('.source27'))el('.source27').hidden=true;
   if(fast)wait=0;
   track=fast||reduce?[]:frames();
   panTo(fast);status()
  }
  function load(i){
   seq=Lives27.make(demos?demos[i].rows:rows);cache.clear();paused=false;zone=-2;compare=false;camera=null;
   lo=at+1;hi=one?lo:seq.length-1;
   if(seek){
    seek.min=lo;seek.max=hi;
    const marks=demos?demos[i].marks:tail?[2039,2045,2051,2058,2064]:[2027,2038,2046,2055,2064];
    el('.marks27').innerHTML=marks.filter(y=>y-2026>=lo&&y-2026<=hi).map(y=>'<button data-year="'+(y-2026)+'">'+y+'</button>').join('');
   }
   if(demos){
    ls('[data-case]').forEach(a=>a.setAttribute('aria-pressed',String(+a.dataset.case===i)));
    el('.source27').innerHTML='<b>存档代码</b><code></code><p>尾声只播放重要事件。固定建筑剖面后，点「播放」可逐年看变化。图中的工位、建筑和店铺数量仅作示意。</p>';
    el('.source27 code').textContent=demos[i].code;
   }
   jump(tail?seq.cuts[0]||lo:lo);fit();panTo();camera=from;draw();last=performance.now()
  }
  // Reveal the full city outside the current crop as it moves into the next page's map.
  // Keep the high-resolution raster intact, even when the viewport is tall and narrow.
  async function leave(manual=false){
   if(returning||session!==r)return;
   thought.hide();
   if(reduce||!page.animate||!camera){close();return}
   if(!one||seq[pos].year>=2038){
    if(!wasInside){close();return}
    returning=true;cancelAnimationFrame(r.frame);page.inert=true;
    try{await page.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-in',fill:'forwards'}).finished}
    finally{if(session===r)close()}
    return
   }
   returning=true;
   cancelAnimationFrame(r.frame);
   const frame=el('.frame27');
   frame.inert=true;
   try{
    // Keep the crop unchanged when the document scrollbar comes back.
    const start=canvas.getBoundingClientRect();
    page.style.width=page.getBoundingClientRect().width+'px';
    // An early exit or a split comparison can leave the preceding year in base.
    renderBay(frameFor(pos),seconds);
    cache.clear();
    // Prepare the next page under the still-opaque player. Its map can change
    // position with the question, the screen width and the document scrollbar.
    document.body.style.overflow=r.old;
    const finish=r.finish;r.finish=null;
    const target=finish?.()?.getBoundingClientRect();
    if(!start.width||!start.height)return;
    const [x,y,a]=camera,b=a/aspect;
    const sx=start.width/a,sy=start.height/b;
    const width=Math.min(start.width,start.height*800/544);
    const end=target?.width&&target.height?target:new DOMRect(
     start.left+(start.width-width)/2,start.top+(start.height-width*544/800)/2,width,width*544/800);
    const mask=document.createElement('div');
    mask.style.cssText='position:fixed;inset:0;overflow:hidden;background:'+(sun.settings()[0]>.5?'#1a3954':'#3aa8aa');
    base.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0';
    mask.appendChild(base);page.prepend(mask);
    frame.style.position='relative';page.style.background='transparent';
    const clip=q=>({clipPath:'inset('+q.top+'px calc(100% - '+q.right+'px) calc(100% - '+q.bottom+'px) '+q.left+'px)'});
    const pose=(l,t,u,v)=>({transform:'translate('+l+'px,'+t+'px) scale('+u/Bay27.S+','+v/Bay27.S+')'});
    const ms=manual?520:820*timeScale();
    const motion={delay:ms*.09,duration:ms*.78,easing:'cubic-bezier(.36,0,.24,1)',fill:'both'};
    frame.animate([{opacity:1},{opacity:0}],{duration:ms*(wasInside ? .38 : .18),fill:'forwards'});
    mask.animate([clip(start),clip(end)],motion);
    base.animate([pose(start.left+(.5*a-x)*sx,start.top+(.5*b-y)*sy,sx,sy),
      pose(end.left,end.top,end.width/800,end.height/544)],motion);
    // Blend in the live page's own lighting, traffic and labels at the landing.
    await mask.animate([{opacity:1},{opacity:0}],{delay:ms*.79,duration:ms*.21,fill:'both'}).finished;
   }catch(e){if(e.name!=='AbortError')console.error(e)}
   finally{if(session===r)close()}
  }
  function next(){
   if(pinned()){
    if(pos<hi)jump(pos+1,0);
    else{paused=done=true;status()}
    return
   }
   if(pos<=12&&story+1<seq[pos].stories.length){jump(pos,story+1);return}
   if(pos<hi){jump(pos<12?pos+1:seq.cuts.find(k=>k>pos)||hi);return}
   if(!all){leave();return}
   paused=done=true;status()
  }
  function choose(id){
    manualView=true;zone=id;collect();area.hidden=true;paused=true;done=false;clock=Math.max(3.5,clock);panTo();status()
  }
  function toggle(){
    if(done){paused=false;compare=false;jump(tail?seq.cuts[0]:lo);return}
    if(paused){compare=false;if(clock<3.5&&zone!==-2)clock=3.5}
    paused=!paused;
    if(!paused&&manualView&&(zone===-2||pinned()&&Rooms27.contextual(zone))&&indoor())clock=duration()*.5;
    if(!paused)manualView=false;
    if(!timed())clock=pinned()&&!paused?0:Math.max(clock,3.5);
    area.hidden=true;status()
  }
  function seekTo(n){
   paused=true;jump(n,0,true)
  }
  page.addEventListener('click',ev=>{
   if(returning)return;
   const a=ev.target.closest('button');
   if(!note.hidden){if(ev.target===note||a?.dataset.action==='dismiss')closeBook();return}
   if(!a){area.hidden=true;if(el('.source27')&&!ev.target.closest('.source27'))el('.source27').hidden=true;return}
   const d=a.dataset;
   if('case'in d){load(+d.case);return}
   if('year'in d){seekTo(+d.year);return}
   if('news'in d){if(compare||paused){jump(pos,+d.news,true)}else jump(pos,+d.news);return}
   if('place'in d){choose(+d.place);return}
   if(a===small){
    const rect=small.getBoundingClientRect(),x=800*(ev.clientX-rect.x)/rect.width,y=544*(ev.clientY-rect.y)/rect.height;
    const dist=s=>(s[1]-x)**2+(s[2]-y)**2;
    choose(places.map(dist).reduce((j,val,k,arr)=>val<arr[j]?k:j,0));return
   }
   if(d.action!=='area')area.hidden=true;if(el('.source27')&&d.action!=='about')el('.source27').hidden=true;
   switch(d.action){
    case 'run':toggle();break;
    case 'occasion':
     occasion=(occasion+1)%(occasions.length+1);manualView=paused=true;
     panTo();status();break;
    case 'payroll':showBook();break;
    case 'epilogue':zone=-2;paused=false;compare=false;jump(seq.cuts[0]);break;
    case 'done':leave(true);break;
    case 'rerun':compare=false;zone=-2;paused=false;jump(lo);break;
    case 'prev':case 'next':showNext(d.action==='prev'?-1:1);break;
    case 'speed':{let opts=[1,2,4,.5];speed=opts[(opts.indexOf(speed)+1)%opts.length];status();break}
    case 'area':area.hidden=!area.hidden;paused=true;status();break;
    case 'lamp':sun.change();miniRefresh=-100;status();break;
    case 'follow':choose(zone===-2?-1:-2);break;
    case 'compare':compare=!compare;paused=manualView=true;clock=Math.max(clock,3.5);panTo(true);divider.value=50;line.style.setProperty('--cut','50%');status();break;
    case 'about':{const src=el('.source27');src.hidden=!src.hidden;paused=true;status();break}
   }
  });
  divider.oninput=()=>{line.style.setProperty('--cut',divider.value+'%');dirty=true};
  if(seek)seek.oninput=()=>{wait=performance.now()+75;paused=true;jump(+seek.value,0,true);wait=performance.now()+75};
  if(one)el('.opt27 input').onchange=e=>{skipYears=e.target.checked};
  function keys(e){
   if(returning)return;
   if(!note.hidden){if(e.key==='Escape')closeBook();return}
   if(e.target.tagName==='INPUT')return;
   if(e.key==='Escape'){if(!area.hidden)area.hidden=true;else if(compare||zone!==-2){compare=false;choose(-2)}else if(!demos)leave(true);return}
   if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
   if(seek&&e.key==='ArrowRight')seekTo(target(1));
   if(seek&&e.key==='ArrowLeft')seekTo(target(-1))
  }
  function resize(){needsFit=true}
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(Math.abs(canvas.clientWidth/Math.max(1,canvas.clientHeight)-aspect)>.003)resize()}):null;
  ro?.observe(canvas);
  function visibility(){last=performance.now()}
  document.addEventListener('keydown',keys);document.addEventListener('visibilitychange',visibility);window.addEventListener('resize',resize);
  r.clean=()=>{ro?.disconnect();document.removeEventListener('keydown',keys);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',resize);section.clear();cache.clear();base.width=1;canvas.width=1};
  function tick(now){
   if(r!==session||returning)return;
   if(!document.hidden&&now>=wait&&(dirty||needsFit||now-last>(section.moving()?30:compare?100:60))){
    if(needsFit){fit();panTo(true)}
    const dt=cap((now-last)/1000,0,.24);last=now;
    if(!reduce){seconds+=dt;sun.step(dt)}
    if(!paused){clock+=dt*speed/timeScale();if(clock>=duration())next()}
    if(session!==r||returning)return;
    if(timed())pan=cap(clock/Math.min(1,duration()*.09));
    else pan=cap(pan+dt*(paused?1:Math.min(2,speed))/(paused?(indoor() ? .48 : .98):.98*timeScale()));
    if(!reduce||dirty||!paused)draw();
   }
   r.frame=requestAnimationFrame(tick)
  }
  const params=demos?new URLSearchParams(location.search):null;
  load(demos?cap(Math.floor(Number(params.get('route'))||1)-1,0,demos.length-1):0);
  // Direct views never replace or load a player's game. They select only the
  // public example, with the same controls as a manual district selection.
  if(demos){
   const spot=new Map([['hall',4],['bank',5],['clock',3],['home',6],['school',1],['workshop',7],['clinic',10]]).get(params.get('area'));
   const startYear=Number(params.get('start'));
   if(spot===undefined&&Number.isInteger(startYear)&&startYear>=2027&&startYear<=2038){
    camera=[400,272,Math.max(800,544*aspect)];section.clear();
    jump(startYear-2026);draw()
   }
   if(spot!==undefined){
    const y=Number(params.get('year'));
    zone=spot;seekTo(Number.isInteger(y)&&y>=2027&&y<=2064?y-2026:lo);draw()
   }
  }
  el('.run27').focus({preventScroll:true});r.frame=requestAnimationFrame(tick)
 }
 document.addEventListener('click',e=>{
   const code=e.target.closest?.('[data-reel26]')?.dataset.reel26;
   if(!code||session)return;const h=BX13.replay(code);if(typeof modal!=='undefined'&&modal.open)modal.close();
   open({rows:CityState91.rows(h,h.z.r),replay:true});
 });
 return {open,close,busy:()=>!!session,reset:()=>{skipYears=false;speed=2}}
})();
