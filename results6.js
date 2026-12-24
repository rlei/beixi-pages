'use strict';
const readLetters6=new Set(),boxes6=new WeakMap(),finished6=new Map();
const seenKey6=code=>'beixi-read-'+code;
function hasRead6(code){
 try{return readLetters6.has(code)||localStorage.getItem(seenKey6(code))==='1'}catch{return readLetters6.has(code)}
}
function focus6(node){
 node.focus({preventScroll:true});node.scrollIntoView({block:'start'});
}
function unlock6(box){
 const {h,y}=boxes6.get(box),gate=box.querySelector('.gate6');
 if(!hasRead6(h.code)){
  gate.innerHTML='<button data-read6 class="primary stretch">读完了，看看这座城的其他未来</button>';
  return;
 }
 const badges=badge6(y);
 gate.innerHTML=badges+'<section class="study6"><small>已解锁　/　蒙特卡洛推演</small><h2>如果再过一万次这二十年</h2><p>保留你的政策、资产、选票和两项家庭决定。重新抽取行情、技术进步、订单和求职机会，看看这封信有多特别。</p><div class="run6" tabindex="-1"></div></section>';
 if(badges)chime(flags6(y).broken?[330,294,220]:[392,494,587,784]);
 const slot=gate.querySelector('.run6');
 if(finished6.has(h.code))show6(box,finished6.get(h.code));
 else invite6(slot);
}
function invite6(slot,note=''){
 slot.innerHTML='<button class="primary stretch" data-run6>开始 10,000 次推演</button><p class="footnote" role="status">'+(note||'在本机运行，可以随时停止。你的来信和存档都会保留。')+'</p>';
}
function halt6(box){
 const ctx=boxes6.get(box);
 if(ctx?.job){
  const job=ctx.job;ctx.job=null;job.worker?.terminate();clearTimeout(job.timer);
  invite6(job.slot,'已停止。本局的家书没有改变。');
 }
}
function begin6(box){
 const ctx=boxes6.get(box);
 if(!ctx||ctx.job||!hasRead6(ctx.h.code))return;
 const slot=box.querySelector('.run6'),h={s:ctx.h.s,log:ctx.h.log};
 const job=ctx.job={slot};
 slot.innerHTML='<div class="track6"><progress aria-label="推演进度" value="0" max="10000"></progress><b>0 / 10,000</b><button class="link" data-stop6>停止</button></div>';
 const valid=()=>{
  if(ctx.job!==job)return false;
  const dialog=box.closest('dialog');
  if(!box.isConnected||box.querySelector('.letter5').hidden||(dialog&&!dialog.open)){halt6(box);return false}
  return true;
 };
 function update({done,result}){
  if(!valid())return;
  slot.querySelector('progress').value=done;slot.querySelector('b').textContent=done.toLocaleString('zh-CN')+' / 10,000';
  if(result){
   ctx.job=null;job.worker?.terminate();
   finished6.set(ctx.h.code,result);
   if(finished6.size>8)finished6.delete(finished6.keys().next().value);
   show6(box,result);
  }
 }
 // In embedded browsers, workers can be disabled. Yield frequently in that case.
 function fallback(){
  if(!valid()||job.local)return;
  job.local=true;job.worker?.terminate();
  let r;
  function step(){
   if(!valid())return;
   try{
    r??=makeStudy6(h);
    const start=performance.now();
    do{if(batch6(r,4))return update({done:r.i,result:finishStudy6(r)})}while(performance.now()-start<14);
    if((r.i%100)<40)update({done:r.i});
    job.timer=setTimeout(step,0);
   }catch(e){ctx.job=null;invite6(slot,'本次未完成，未计入部分数据。可重新推演。');console.error(e)}
  }
  step();
 }
 try{
  const w=job.worker=new Worker('worker6.js?v=71');
  w.onmessage=e=>{if(!job.local)update(e.data)};
  w.onerror=e=>{e.preventDefault();fallback()};w.onmessageerror=fallback;w.postMessage(h);
 }catch{fallback()}
}
const pct6=n=>(n/100).toFixed(2).replace(/\.?0+$/,'')+'%';
let plotNumber6=0;
function graph6(y,r){
 const plotID=++plotNumber6;
 const start=y.origin.cash;
 const lo=Math.floor(Math.min(0,start,...r.band.map(a=>a[0]),...y.years.map(a=>a.cash))/10)*10;
 const hi=Math.max(10,Math.ceil(Math.max(start,...r.band.map(a=>a[2]),...y.years.map(a=>a.cash))/10)*10);
 const xy=(v,i)=>(42+i*19)+','+(16+153*(hi-v)/(hi-lo)).toFixed(1);
 const arr=a=>[start,...a].map(xy);
 const line=(a,color,w)=>'<polyline points="'+arr(a).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+w+'"/>';
 const ribbon=arr(r.band.map(a=>a[0])).concat(arr(r.band.map(a=>a[2])).reverse()).join(' ');
 return '<div class="plot6"><b>林家每年还剩多少现金？</b><small>单位为万，低于零表示透支</small>'+
 '<svg role="img" aria-label="二十年里林家现金变化，粗线分别标出本局与一万次推演中位数" viewBox="-19 0 476 216"><defs><clipPath id="crop6-'+plotID+'"><rect x="42" y="16" width="381" height="154"/></clipPath></defs>'+
 '<polygon points="'+ribbon+'" fill="#c6dfd1"/><g clip-path="url(#crop6-'+plotID+')">'+r.points.map(a=>line(a,'#295c502c',1)).join('')+'</g>'+
 [...new Set([hi,0,lo])].map(v=>'<g transform="translate('+xy(v,0)+')"><text x="-5" dy="5" text-anchor="end">'+v+'</text><path d="M0 0h380" stroke="'+(v===0?'#687770':'#cbcec2')+'" stroke-dasharray="4 4"/></g>').join('')+
 line(r.band.map(a=>a[1]),'#126551',3)+line(y.years.map(a=>a.cash),'#ba4025',3)+
 [0,10,20].map(i=>'<text x="'+(42+i*19)+'" y="201" text-anchor="middle">'+(2041+i)+'</text>').join('')+
 '</svg><div class="legend6"><b>这封信</b><b>中位数</b><span>中间 80%</span></div><p class="footnote">细线是其中 20 次推演。色带按每一年分别计算，个别年份会有样本落在图外。逐年读数可以横向滑动。</p></div>'+
 '<details><summary>逐年读数</summary>'+table6(['年份','较低 10%','中位数','较高 10%','来信'],r.band.map((a,i)=>[2042+i,...a,y.years[i].cash]),true)+'</details>';
}
const labels6={linUnderwater:'林家资不抵债',major:'林家成为港企大股东',broken:'周家因担保个人破产',lasting:'两次都实现三方共赢 年',negative:'林家年末透支',cross:'林川曾在邻港干满一年',refi:'林家办成延长房贷还款期',trouble:'港企重整'};
function show6(box,r){
 const {h,y}=boxes6.get(box),s=h.s,t=r.counts,f=flags6(y);
 const rows=(...keys)=>keys.map(k=>[labels6[k]||({stable:'林家站稳脚跟',city:'货运、岗位和市财政都达标',better:'林家净资产超过沈家',control:'周家仍绝对控股',offer:'银行曾询问担保',sign:'周家实际签字',call:'银行向周家追偿',tender:'靠担保授信中标',unstable:'林川曾连续两年工时不足',school:'林禾有机会进修',retrain:'林川在尾声通过夜校考试'})[k],f[k]?'是':'否',pct6(t[k])]);
 const slot=box.querySelector('.run6');
 const sample=Object.entries(r.examples).map(([k,a])=>'<button class="historyLine" data-tail6="'+a+'"><b>'+labels6[k]+'</b><small>第 '+(a-firstDraw6+1)+' 次推演　·　展开</small></button>').join('');
 const special=['major','broken','lasting'].filter(k=>f[k]).map(k=>'<p class="highlight6">'+labels6[k]+'。同一起点下，10,000 次中出现了 '+t[k]+' 次。</p>').join('');
 slot.innerHTML='<p role="status"><b>10,000 次推演完成</b>　'+(s.edition===7&&y.startWealth[1]<0?'这局从林家资不抵债时开始。到 2061 年，有 '+(runs6-t.linUnderwater).toLocaleString('zh-CN')+' 次净资产回到零或以上。':t.negative?'到 2061 年，有 '+t.negative.toLocaleString('zh-CN')+' 次林家现金仍为负。':'到 2061 年，这一万次里没有出现林家现金为负。')+'</p>'+special+graph6(y,r)+
 '<h3>同一个起点，有多少种去向？</h3>'+table6(['到 2061 年','来信','占比'],rows('negative',...(s.edition===7?['linUnderwater']:[]),'stable','better','city','major','broken','lasting'))+
 '<p class="footnote">'+(!s.coop?'2036 年没有开合作社，林家失去了以技术换股的机会。':'')+(!s.creditPlan?'周家没有担保，公司重整不会触发个人追偿。':'')+(!jointWin(s,y.base)?'2041 年尚未达成三方共赢，因此无法解锁长久共赢。':'')+'0% 表示本批未观察到。这里是游戏规则下的条件频率。</p>'+
 '<h3>三家净资产 · 万</h3>'+table6(['家庭','较低 10%','中位数','较高 10%'],r.wealth.map((row,i)=>[names6[i],...row]))+
 table6(['家庭','比 2041 年更穷','孩子有全年工作'],['shen','lin','zhou'].map((k,i)=>[names6[i],pct6(t[k+'Down']),pct6(t[k])]))+
 '<details><summary>跨港、培训、房贷与担保</summary>'+table6(['二十年内','来信','占比'],rows('cross','retrain','unstable','refi','school','offer','sign','tender','trouble','call','control'))+
 '<p class="footnote">每项都以本局的 10,000 次为分母，同一次可能发生多件事。周家控股看 2061 年末。连续工时不足不计夜校就读年。</p></details>'+
 (sample?'<h3>走进另一条时间线</h3><p class="footnote">按事件各取首个命中的样本。只供查阅，不改变来信和存档。</p>'+sample+'<div class="alt6" tabindex="-1"></div>':'')+
 '<details><summary>概率和特别结局如何计算？</summary><p>固定 2041 年末的状态。每次重抽二十年的外部冲击，包括两港技术进步、市场、招聘、急用支出与创业成败。比较不同存档时用同一万组冲击，重开同一封信结果可复现。</p><p>'+(s.edition===7?'林家现金为负记作透支。算上房屋净值和股权后，净资产仍为负才算资不抵债。':'')+'林家持有港企至少 10% 且价值达到 100 万，记为大股东。公司重整时被追偿、周家可用现金不足才记为个人破产。家庭净资产包括住房净值和持有的股权。</p><p>林家站稳脚跟需有全年工作、至少 3 万现金，扣除基本生活费后的工钱与市民分红能付住房支出。城市需实运超过 88 万吨、至少 1,000 个岗位且市政府没有欠债。长久共赢要求 2041 年已三方共赢，2061 年林家与城市仍达标，三家净资产均不低于 2030 年。</p><p>较低和较高两列为第 10 和 90 百分位数。单次罕见事件的样本误差可能很大。这是虚构北汐的情景实验。</p></details>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button'),box=b?.closest('.futureMail');
 if(b?.hasAttribute('data-jump6')){
  const cover=[...(b.closest('dialog')||document.querySelector('#scene')).querySelectorAll('[data-mail6]')].at(-1);
  if(!cover)return;
  if(cover.nextElementSibling.hidden)cover.click();else cover.nextElementSibling.scrollIntoView({block:'start'});
  return;
 }
 if(!box)return;
 // The save decoder owns the list of compatible rulesets. All edition 7 variants use the street letter.
 if(decodePlay(box.querySelector('[data-mail6]').dataset.mail6).edition===7){streetClick82(box,b);return}
 const cover=box.querySelector('[data-mail6]'),paper=box.querySelector('.letter5');
 if(b===cover||b.hasAttribute('data-fold6')){
  const open=paper.hidden;
  if(open&&!boxes6.has(box)){
   const h=replayCode(cover.dataset.mail6),y=future6(h);
   boxes6.set(box,{h,y});paper.innerHTML=letter6(h,y);unlock6(box);
  }
  if(!open)halt6(box);
  paper.hidden=!open;cover.setAttribute('aria-expanded',String(open));cover.querySelector('.openLabel').textContent=open?'把信收好':'拆开这封信';
  if(open){paper.querySelector('h2').focus({preventScroll:true});paper.scrollIntoView({block:'start'})}
  else focus6(cover);
  return;
 }
 const ctx=boxes6.get(box);if(!ctx)return;
 if(b.hasAttribute('data-read6')){
  readLetters6.add(ctx.h.code);try{localStorage.setItem(seenKey6(ctx.h.code),'1')}catch{}
  unlock6(box);focus6(box.querySelector('.gate6'));
 }
 if(b.hasAttribute('data-run6'))begin6(box);
 if(b.hasAttribute('data-stop6'))halt6(box);
 if(b.dataset.tail6){
  const id=Number(b.dataset.tail6),y=future6(ctx.h,id),out=box.querySelector('.alt6');
  out.innerHTML='<h3>另一个二十年 · 第 '+(id-firstDraw6+1)+' 条</h3>'+table6(['净资产 · 万','来信','样本'],names6.map((n,i)=>[n,ctx.y.finish[i],y.finish[i]]))+'<p>林家'+(y.x.cash<0?'透支 '+-y.x.cash+' 万。':'还有 '+y.x.cash+' 万现金。')+(y.finish[1]<0?'资不抵债，净缺口 '+-y.finish[1]+' 万。':'')+verdict4(y.x,y.x.eco.cargo)+'。</p>'+turning6(y)+'<button class="plain stretch" data-back6>回到样本列表</button>';
  ctx.source=b;focus6(out);
 }
 if(b.hasAttribute('data-back6')){
  box.querySelector('.alt6').innerHTML='';focus6(ctx.source);
 }
});
