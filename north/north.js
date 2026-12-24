const NorthExamples=[
 ['大学与球场','BX27-1DEZBN-BCAAACCACA-AABABABBBA-DDCABBADAA','站在讲台上，明远能望见新体育场。'],
 ['小满的航电实验室','BX27-1DEZCV-DCDCAAAACA-DCACABABCB-ADDACCCADAA','在家门口读完大学，她接下了航电测试的工作。'],
 ['技校到病房','BX27-1DEZ7P-ACBAAABABA-BAAADCABAB-ABABABDABAA','学完病区护理，小满从技校走进了综合医院。'],
 ['搁浅的蓝图','BX27-1DEZA6-BCACBBBBBA-DBAADAABAB-ACDABCCCABA','研发中心没有等到开门的那一天。']
];

'use strict';
const NorthReview=(()=>{
 const sheet=document.createElement('dialog');
 sheet.id='ridge';sheet.setAttribute('aria-label','北汐 · 北岭新区推演');
 document.body.appendChild(sheet);
 const $=s=>sheet.querySelector(s),fmt=v=>Math.round(v).toLocaleString('zh-CN');
 const kids=['明远','小满','予安'],names=NorthJobs.names,parties=['港湾党','新航党'];
 const title=p=>p.phase===5?'二期建设':p.phase===4?p.applied===1?'全面投用':'一期投用':['等待拨款','地基施工','主体建设','安装设备'][p.phase];
 const channels=['大学讲师、科研助理','病区护士、医学检验师','青训教练、赛事运营','航电工程师、精密检测','海上检修、电气工程师'];
 const desc=['大学与技校分设，大学接收本地学生，技校保留实训场。','原诊所继续接诊，楼上增设了病房和检验科。','第一片看台沿着跑道落成，主场和青训共用草地。','天线旁的实验室承担航电测试和零件检测。','机修厂开始接海上检修订单，码头添了运维船。'];
 let index=0,game,seq,raw,pos=38,night=false,anim=0,lastPaint=0,frame,clock=5,active=null,oldStyle='';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const list=x=>x.map((s,i)=>'<button type="button" data-choose="'+i+'" aria-pressed="'+(i===index)+'">'+s[0]+'</button>').join('');
 function econ(h){
  const r=h.z.B.path26.at(-1),n=r.north;
  if(!n)return '';
  return '<div class="nReceipt"><b>北岭新区 · 2064 年</b>全市 '+fmt(r.pop)+' 人，'+fmt(r.employed)+' 人就业。'+(n.projects.length?n.projects.map(p=>names[p.id]+'（'+title(p)+'）').join('、')+'。':'市政条件不足，新项目未能立项。')+'<p>当年居民支出 '+fmt(r.consumption)+' 万元，计入降价后约买到了 '+fmt(n.real)+' 万元的商品和服务。</p><button class="plain stretch" data-ncity="'+h.code+'">看产业、就业和孩子们的去向</button></div>'
 }
 function plot(){
  const records=seq.slice(12).map(t=>t.metro.employed),min=Math.min(...records)-15,max=Math.max(...records)+15;
  const x=i=>13+294*i/26,y=v=>11+56*(max-v)/(max-min);
  return '<svg class="nChart" viewBox="0 0 320 79" role="img" aria-label="2038 年至 2064 年就业变化"><path d="M13 68H307" stroke="#bccbc1"/><polyline fill="none" stroke="#1b796d" stroke-width="2.3" stroke-linejoin="round" points="'+records.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/><line x1="'+x(pos-12)+'" x2="'+x(pos-12)+'" y1="4" y2="68" stroke="#a64a1f" stroke-dasharray="3 3"/><circle cx="'+x(pos-12)+'" cy="'+y(records[pos-12])+'" r="4" fill="#b14e23"/></svg>'
 }
 function showYear(target,pid=null){
  pos=Math.min(38,Math.max(12,target));active=pid;
  const d=seq[pos],y=d.year,r=d.metro,t=r.north,pr=t?.projects||[],past=seq.slice(13,pos+1).map(a=>a.metro.north);
  $('input').value=y;
  $('input').setAttribute('aria-valuetext',y+' 年');
  $('.nShade b').textContent=y+' 年　'+(t?parties[t.party]+'执政':'投票结束');
  $('.nShade button').textContent=night?'切到白天':'切到夜晚';
  sheet.querySelectorAll('[data-yr]').forEach(a=>a.setAttribute('aria-current',String(+a.dataset.yr===y)));
  const pin=$('.nPin');
  pin.hidden=pid===null;
  if(pid!==null){
   const [,x,cy]=Lives27.sites[NorthJobs.zones[pid]];
   pin.style.left=Math.max(16,Math.min(83,x/8))+'%';pin.style.top=Math.max(16,cy/5.44)+'%';pin.textContent=names[pid]
  }
  const projects=pr.map(p=>{
   const live=p.phase>=4,prev=seq[pos-1].metro?.north?.projects?.find(a=>a.id===p.id);
   const term=game.z.B.terms28?.find(a=>a.year===y);
   const paused=(!live||p.phase===5)&&prev&&prev.paid===p.paid&&(!p.open||p.phase===5&&!p.done);
   const phase=paused?'暂停施工':title(p),progress=paused?(term?.stage?'市财政重整，工程暂缓。':term?.opening<0?'年初市库赤字，停拨工程款。':'今年没有新增工程款。'):'';
   const extra=live?(p.hires?'这一届有 '+p.hires+' 人在这里工作。':'')+(p.applied<1&&p.phase!==5?'目前按规划规模的四分之一运行。':''):'';

   const body=p.year+' 年'+parties[p.party]+'立项'+(live?'，'+p.open+' 年投用':'')+'。'+(live?desc[p.id]+(p.id>1&&!p.good?'外地需求偏弱。':''):'累计投入 '+fmt(p.paid)+' 万元。')+(p.done&&p.done<=y?' '+p.done+' 年完成扩建。':'');
   return '<button class="nProject" data-id="'+p.id+'"><span>'+phase+'</span>'+names[p.id]+'<small>'+body+progress+'</small><small>'+channels[p.id]+(extra?'。'+extra:'')+'</small></button>'
  }).join('');
  const people=game.z.r.youth.children.slice(0,3).map((k,j)=>{
   const yr=k.years?.find(a=>a.y===y),started=k.intake24&&k.intake24<=y,study=started?(k.nCampus||['','职业学校','国内大学','海外大学'][k.school])+' · '+k.entrance:y<2052?'还未填志愿':k.intake24>y?'准备再次申请':'直接就业';
   const label=y<2052?'':yr?.status||'在读';
   const prior=k.nCareer?.filter(a=>a.year<=y).at(-1);
   return '<div class="nKids"><b>'+kids[j]+'</b>'+label+'<small>'+study+(prior&&prior.label!==label?'。'+prior.year+' 年曾任'+prior.label:'')+'</small></div>'
  }).join('');
  const jobs=d.metro.employed,change=jobs-seq[12].metro.employed;
  $('.nReport').innerHTML='<div class="nStats"><div>居民<b>'+fmt(r.pop)+'</b></div><div>就业<b>'+fmt(jobs)+'</b></div><div>失业率<b>'+r.u.toFixed(2)+'%</b></div></div>'+
   plot()+'<div class="nTrail">就业人数 · '+y+' 年比 2038 年'+(change<0?'少 ':change>0?'多 ':'相同')+(change?fmt(Math.abs(change))+' 人':'')+'</div>'+
   '<h3>这一年的项目</h3>'+(projects||'<p>'+(y===2038?'北部留出了大学、体育场和研发用地。':'尚未立项。预算和产业条件都要满足，项目才会动工。')+'</p>')+
   '<h3>三家的孩子</h3>'+people+(t&&y>=2052?'<small>全市抽样的 101 个孩子中，'+(t.campus||0)+' 人曾入读北汐大学，'+(t.placements||0)+' 人正在新行业工作。</small>':'')+
   '<h3>城市账本 · 万元</h3><div class="nStats"><div>市库余额<b>'+fmt(r.fund)+'</b></div><div>消费支出<b>'+fmt(r.consumption)+'</b></div><div>购买力估计<b>'+fmt(t?.real??r.consumption)+'</b></div></div>'+
   (t?'<p class="nNote">本地采购比例 '+(100*t.rate).toFixed(1)+'%，今年交付的本地设备订单按本地增加值计 '+fmt(t.bought)+' 万元，新行业交付外来订单 '+fmt(t.sales)+' 万元。2039 年以来，降价累计为居民增加了 '+fmt(past.reduce((s,n)=>s+n.relief,0))+' 万元的购买力。</p>':'');
  if(!frame||frame.n!==pos||frame.night!==night){
   frame=null;const render=Bay27.build(d,night);const el=$("canvas");el.width=Bay27.W;el.height=Bay27.H;const ctx=el.getContext("2d",{alpha:false}),img=ctx.createImageData(el.width,el.height);frame={n:pos,night,render,ctx,img,buf:new Uint32Array(img.data.buffer)};
   paint(0,true);
  }
 }
 function paint(tm,force=false){
  if(!sheet.open||!frame||document.hidden)return;
  if(force||tm-lastPaint>82){
   clock+=Math.max(0,Math.min(.2,(tm-lastPaint)/1000));
   frame.render(frame.buf,clock,night?1305:620);
   frame.ctx.putImageData(frame.img,0,0);lastPaint=tm
  }
 }
 function loop(tm){
  if(!sheet.open||reduce.matches)return;
  paint(tm);anim=requestAnimationFrame(loop)
 }
 function clean(){cancelAnimationFrame(anim);frame=null;document.body.style.overflow=oldStyle}
 function exit(){clean();sheet.close();if(/^#(?:stories|city=)/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}
 function launch(i=0,own=null,year=2064){
  index=own?-1:i;game=own||BX13.replay(NorthExamples[i][1]);raw=CityState91.rows(game,game.z.r);seq=Lives27.make(raw);
  if(!sheet.open){oldStyle=document.body.style.overflow;document.body.style.overflow='hidden';sheet.showModal()}
  const source=NorthExamples[index],cityName=source?.[0]||'这一局的北汐';
  sheet.innerHTML='<div class="nTop"><div class="nBar"><b>北汐　·　北岭新区</b><button data-close-n>'+(own&&document.getElementById('modal').open?'返回这一局':'回到游戏')+'</button></div></div><div class="nShell">'+
    (own?'<div style="height:16px"></div>':'<div class="nNav" aria-label="自动推演的四条路径">'+list(NorthExamples)+'</div>')+
    '<div class="nMain"><div class="nView"><div class="nTown"><canvas aria-label="年度城市全景"></canvas><div class="nPin" hidden></div><div class="nShade"><b></b><button data-night-n></button></div></div><div class="nRail"><div class="nLegend"><span>■ 港湾党</span><span>■ 新航党</span>拖动查看年份</div><div class="nPolicy">'+seq.slice(13).map(d=>'<i class="'+(d.metro.north.party?'sailN':'')+'" title="'+d.year+' 年 · '+parties[d.metro.north.party]+'"></i>').join('')+'</div><input aria-label="推演年份" type="range" min="2038" max="2064" step="1"><div class="nYears">'+[2038,2044,2051,2058,2064].map(y=>'<button data-yr="'+y+'">'+y+'</button>').join('')+'</div><div class="nActions"><button class="nPrimary" data-tail-n>播放十幕推演</button><button data-letter-n>'+(own?'查看这局的来信':'看这局与家书')+'</button></div></div></div>'+
    '<div class="nSide"><h2>'+cityName+'</h2><p>'+(source?.[2]||'查看这一局的产业、孩子和城市账本。')+'</p><div class="nReport"></div><details><summary>复盘码与规则</summary><code>'+game.code+'</code><p class="nNote">同一复盘码保留前十二年的选择。试玩版独立推演后续选举与产业，存档与正式版分开。每年本地采购比例随工业、培训和供应能力变化，半数为本地增加值。可兑现成本下降的一半用于居民降价。购买力按消费加实际让利估算。工程款从一般建设预算中划拨。近三年失业率始终在 4% 以内时，先建四分之一规模的一期。预算吃紧时可停工，后续扩建还要看用工与订单。点击项目名可在地图上定位。</p></details></div></div></div>';
  $('input').oninput=e=>showYear(+e.target.value-2026);
  sheet.scrollTop=0;lastPaint=0;cancelAnimationFrame(anim);frame=null;showYear(year-2026);$('.nPrimary').textContent='播放推演 · '+seq.cuts.length+' 幕';loop(0)
 }
 sheet.addEventListener('cancel',e=>{e.preventDefault();exit()});
 sheet.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close-n')){exit();return}
  if(b.dataset.choose!=null){const i=+b.dataset.choose;launch(i);if(location.hash.startsWith('#stories'))history.replaceState(null,'','#stories-'+(i+1));return}
  if(b.dataset.yr)showYear(+b.dataset.yr-2026);
  if(b.dataset.id!=null){showYear(pos,+b.dataset.id);$('.nView').scrollIntoView({block:'nearest',behavior:reduce.matches?'instant':'smooth'})}
  if(b.hasAttribute('data-night-n')){night=!night;showYear(pos,active)}
  if(b.hasAttribute('data-letter-n')){
    const code=game.code;exit();replayView(code);
    if(index<0){const box=document.querySelector('#modal [data-mail6]');if(box?.getAttribute('aria-expanded')!=='true')box?.click()}return
  }
  if(b.hasAttribute('data-tail-n')){
   const keep=game,which=index;exit();
   const other=document.getElementById('modal'),was=other.open;
   if(was)other.close();
   Seasons26.open({rows:raw,at:12,tail:true,finish:()=>{if(was&&!other.open)other.showModal();launch(which,which===-1?keep:null)}})
  }
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-ncity]');if(!b)return;
  e.preventDefault();launch(-1,BX13.replay(b.dataset.ncity))
 });
 document.getElementById('northExamples').onclick=e=>{e.stopPropagation();BeixiDawn.dismiss();launch()};
 document.getElementById('northMenu').onclick=()=>launch();
 function direct(){
  const match=location.hash.match(/^#stories(?:-([1-4]))?$/);
  if(match){BeixiDawn.dismiss();launch(+(match[1]||1)-1);return}
  if(/^#city=BX27-[A-Z0-9-]{15,48}$/.test(location.hash)){
   let h;try{h=BX13.replay(location.hash.slice(6))}catch{return}
   if(h.version===27&&h.z?.B?.path26.at(-1)?.north){BeixiDawn.dismiss();launch(-1,h)}
  }
 }
 window.addEventListener('hashchange',direct);
 return {launch,direct,econ};
})();
