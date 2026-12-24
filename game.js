'use strict';
const $=q=>document.querySelector(q);
const icons={
 ledger:'M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z M12 6v15 M6 9h3m-3 4h3m6-4h3m-3 4h3',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 2.8c-1 .4-1 1.2-1 2.2m0 2v2',
 muted:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m-6 0 6-6',
 sound:'M3 9h4l5-5v16l-5-5H3z M16 8q5 4 0 8m3-11q7 7 0 14',
 restart:'M4 10a8 8 0 1 1 1 7M4 4v7h7',
 flag:'M5 22V3h8v2h7l-2 5 2 5h-8v-2H5',
 paper:'M5 2h10l4 4v16H5z M14 2v6h5 M8 12h8m-8 4h6',
 close:'M5 5l14 14m0-14L5 19',
 jobs:'M3 7h18v13H3zM9 7V4h6v3m-12 6h18m-10-2v4h2v-4z',
 cap:'M3 17l-2-6 11-2 11 2-2 6M6 10V6h12v4M10 6V3h4v3M2 20q3-3 5 0 3-3 5 0 3-3 5 0 3-3 5 0',
 fund:'M3 9h18V7l-9-5-9 5z M5 10v8m5-8v8m4-8v8m5-8v8M2 21h20',
 cash:'M21 7H3v14h18zM4 7V5l13-3v5m5 5h-6v4h6z',price:'M2 12l10-9 10 9M5 10v11h14V10m-9 11v-7h4v7',bank:'M3 21V10l7-4v4l6-4v5h5v10zM7 15h2m2 0h2m2 0h2',share:'M12 3a9 9 0 1 0 9 9h-9zM15 2v7h7a8 8 0 0 0-7-7z',loan:'M3 5h18v14H3zM3 10h18M6 15h6'};
const ic=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="'+(icons[k]||icons.cash)+'"/></svg>';
document.querySelectorAll('i[data-icon]').forEach(x=>x.outerHTML=ic(x.dataset.icon));
const digit=v=>{
 let path='';String(v).split('').forEach((a,i)=>['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111'][a].split('').forEach((d,j)=>{if(+d)path+='M'+(4*i+j%3)+' '+Math.floor(j/3)+'h1v1h-1z'}));
 return '<svg role="img" aria-label="'+v+'" viewBox="0 0 15 5" shape-rendering="crispEdges"><path fill="currentColor" d="'+path+'"/></svg><span>年</span>';
};
let sound=false,audio;
const chime=(freqs=[330,440])=>{
 if(!sound||!window.AudioContext)return;
 try{audio??=new AudioContext();audio.resume();freqs.forEach((v,i)=>{
 let osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.088;
 osc.type='triangle';osc.frequency.value=v;osc.connect(gain);gain.connect(audio.destination);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.12,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+.27);osc.start(t);osc.stop(t+.28)})}catch{}
};
$('#sound').innerHTML=ic('muted');
$('#sound').onclick=()=>{sound=!sound;$('#sound').innerHTML=ic(sound?'sound':'muted');$('#sound').setAttribute('aria-label',sound?'关闭声音':'开启声音');chime([392,494,587])};
const modal=$('#modal');
const pop=(t,body,wide=false)=>{
 modal.className=wide?'wide':'';
 modal.innerHTML='<div class="modalBar"><h2 id="modalTitle">'+t+'</h2><button aria-label="关闭" id="closePop">'+ic('close')+'</button></div><div class="pad">'+body+'</div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0;$('#closePop').onclick=()=>modal.close();
};
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
const actionButtons=(a,b)=>'<div class="confirm"><button class="plain" id="cancel">'+a+'</button><button class="primary" id="confirm">'+b+'</button></div>';
const choose=callback=>{$('#cancel').onclick=()=>modal.close();$('#confirm').onclick=()=>{modal.close();callback()}};
$('#pastBtn').onclick=pastList;
initSave();
const mayorView=()=>edition>=4&&term===0;
function advance(act){
 commands.push(act);read(commands);save();render();
 if(edition!==7&&(mode==='year'||mode==='law')&&s.track.length%4!==0&&matchMedia('(max-width:760px)').matches)window.scrollTo(0,Math.max(0,$('#sky').offsetHeight-24));
 else window.scrollTo(0,0);
 chime(mode==='result'?[294,370,440,587]:[330,494]);
}
function reset(){pop('重新开局','<h2>回到 2030 年？</h2><p>新一局会重抽事件和行情。未完成的进度会丢失，已完成的记录仍可在「存档」中查阅。</p>'+actionButtons('保留进度','重新开局'));choose(()=>{commands=[];past=null;invalidSave=false;edition=7;activeRules91=16;started11=null;seed=newSeed();read([]);save();render();window.scrollTo(0,0)})}
$('#startOver').onclick=reset;
document.addEventListener('click',e=>{if(e.target.closest('[data-update]'))reset()});
const keys=d=>Object.keys(d).filter(k=>k in names&&d[k]!==0);
const amount=(k,v)=>v+unit[k];
const displayName=k=>mayorView()&&k==='share'?'原股东持股':names[k];
function delta(d,old=s){
 let ks=keys(d);return ks.length?'<div class="delta">'+ks.map(k=>'<div class="line"><span>'+names[k]+'</span><span>'+amount(k,old[k])+'</span><b class="'+(d[k]*(['loan','debt'].includes(k)?-1:1)>0?'pos':'neg')+'">'+amount(k,old[k]+d[k])+'</b></div>').join('')+'</div>':'<p class="footnote">账面数字暂时不变。</p>';
}
const impact=(d,full=false)=>{
 const ks=keys(d).filter(k=>!(mayorView()&&k==="cash"&&mode!=="end"&&!modal.open));return '<span class="impact">'+ks.map(k=>'<span class="'+(d[k]*(['loan','debt'].includes(k)?-1:1)>0?'pos':'neg')+'">'+displayName(k)+' '+signed(k,d[k])+'</span>').join('')+'</span>';
};
const sub=(t,y)=>'<div class="subline"><span>'+ic('paper')+t+'</span><span>'+y+'</span></div>';
const continueButton=t=>'<button id="'+(t==='回到游戏'?'exitHelp':'next')+'" class="primary stretch">'+t+'</button>';
const checks=v=>'<ul class="flags">'+v.check.map(([txt,ok])=>'<li>'+txt+'<b class="'+(ok?'pos':'neg')+'">'+(ok?'已达成':'未达成')+'</b></li>').join('')+'</ul>';
const resultTitle=v=>v.check.every(x=>x[1])?'本届目标全部达成':'本届目标达成 '+v.check.filter(x=>x[1]).length+' / 3';
const last=()=>log[log.length-1];
function sceneSky(){
 if(edition===7)return;
 const vote=mode==='vote'||mode==='result';drawHarbor(mode==='end'?0:vote?3:[0,1,2][term],term,s);
}
let resizeT;window.addEventListener('resize',()=>{clearTimeout(resizeT);resizeT=setTimeout(sceneSky,120)});
const termNames=['第一届','第二届','第三届'];
function sidebar(t,y){
 let r=roles[t],k=[['jobs','cap','fund'],['cash','price',s.loan?'loan':'jobs'],['share','bank','cap']][t];
 if(mode==='end')k=['jobs','cap','fund'];
 let note=['执政党 · '+parties[s.party]+'　选后兑现竞选承诺',s.station+' · '+s.house+' · '+(s.skill?'有维修证':'无维修证'),(s.union?'集体合同有效':'无集体合同')+' · '+(s.debt?'欠款 '+s.debt+' 万':'无定期贷款')][t];
 let box='<div class="idcard"><div class="idtop">'+termNames[t]+' · '+['市政厅','林家','周家'][t]+'<span>'+(2030+t*4)+' — '+(2033+t*4)+'</span></div><div class="identity">'+portrait(t)+'<div><div class="titleName"><b>'+r.short+'</b>'+r.job+'</div><small>'+(t===0&&mode==='result'&&s.party===1?'港湾党 · 卸任':r.tag)+(t===1?' · '+s.station:'')+'</small></div></div><div class="goal"><span class="kicker">'+ic('flag')+'任期目标</span>'+r.aim+'</div></div>';
 if(mode==='end')box='<div class="idcard"><div class="idtop">北汐十二年<span>2030 — 2041</span></div><div class="identity groupPhoto">'+portrait(0)+portrait(1)+portrait(2)+'</div><div class="goal">三个人，一座城。你做了十二次年度决定，'+(edition>=4?'通过一项长期法律，':'')+(edition===6?'留下两项家庭决定，':'')+'投出了三张选票。</div></div>';
 $('#side').innerHTML=box+'<div class="status"><div class="row"><h3>'+(mode==='end'?'最终市况':['城市账本','家庭账本','公司账本'][t])+'</h3><button class="link" id="detailsBtn">查阅历年</button></div><div class="statbox">'+k.map(key=>'<div class="stat">'+ic(key)+'<span>'+names[key]+'</span><b class="'+(s[key]<0?'neg':'')+'">'+s[key]+'</b><small>'+unit[key]+'</small></div>').join('')+'</div><div class="footnote">'+(mode==='end'?'执政党 · '+parties[s.party]:note)+'</div></div>';
 if(edition>=4)$('#side').insertAdjacentHTML('beforeend',civicPanel(s,log));
 if(mode==='year'||mode==='law'){
  $('#side').insertAdjacentHTML('beforeend',pollView(s,t,log));
 }
 if(s.edition>=2&&t===2&&mode!=='end'){
  $('#side').insertAdjacentHTML('beforeend','<div class="watch"><b>林家近况</b>　'+s.station+' · '+money(s.cash)+'<div>'+housingBill(s)+(s.loan?'，另欠周转款 '+s.loan+' 万':'')+'</div></div>');
 }
 $('#detailsBtn').onclick=ledger;
}
function ranges(o,full=false){
 const risks=o.spans.filter(k=>['fund','bank','cash'].includes(k.k)&&s[k.k]+k.lo<0).map(k=>names[k.k]);
 const spans=o.spans.map(k=>'<span class="'+(['loan','debt'].includes(k.k)?(k.lo>=0?'neg':k.hi<=0?'pos':''):(k.lo>=0?'pos':k.hi<=0?'neg':''))+'">'+displayName(k.k)+' '+k.content+'</span>').join('');
 return '<span class="impact estimate">'+spans+'</span>'+(o.chances?'<span class="familyTag">'+o.chances+'</span>':'')+(full&&risks.length?'<p class="neg">'+risks.join('、')+'有透支风险。</p>':'');
}
function actual(l){
 return '<div class="memo"><small>'+l.year+' 年结算 · '+l.title+'</small>'+l.detail+(l.bill?'<div>'+l.bill+'</div>':'')+impact(l.d)+(l.s.edition>=4?budgetLine4(l):"")+'</div>';
}
function yearPage(){
 let n=s.track.length,page=optionsFor(s,n,true);
 const pastEffects=consequences(s,n,log);
 let reminder=pastEffects.length?'<div class="causes">'+pastEffects.map(r=>'<div class="cause"><strong>'+r.year+' · '+r.person+' · '+r.title+'</strong><span>'+r.why+'</span></div>').join('')+'</div>':'';
 let oldPanel=s.edition<6?'<div class="legacy">这局保留'+versionName(edition)+'规则。<button class="link" data-update>开始第十六版</button></div>':'';
 if(n===0&&edition===6)oldPanel='<div class="editionStamp">第六版 · 十二年决策，二十年家书</div>';
 if(n===1&&edition>=4)oldPanel+='<div class="memo"><small>收益分配法已通过 · '+policyName(s)+'</small>'+lawText(s)+'</div>';
 else if(n>0&&n%4!==0&&edition>=3)oldPanel+=actual(last());
 else if(n>0&&n%4!==0)reminder+='<details class="backStory"><summary>回看上一年 · '+last().title+'</summary><p>'+last().detail+(last().bill?' '+last().bill:'')+'</p></details>';
 let content=oldPanel+sub(page.tag,(2030+n)+' · 第 '+(n%4+1)+' / 4 年')+'<h1>'+page.title+'</h1>'+reminder+'<p class="lead">'+page.body+'</p>'+(edition===6?scene6(s,n):'')+(edition===6&&[3,6,9,10].includes(n)?'':'<blockquote>'+page.quote+'</blockquote>');
 let list=page.choices.map((o,i)=>'<button data-opt="'+i+'" class="option" '+(o.block?'disabled':'')+'><span class="optLetter">'+'ABC'[i]+'</span><span><span class="optTop"><b>'+o.title+'</b>'+(past&&past.end.track[n]===o.id?'<span class="mi">上局的选择</span>':'')+'</span><span class="optText">'+o.desc+'</span>'+(o.block?'<span class="impact neg">'+o.block+'</span>':edition>=3?ranges(o):impact(o.d)+(o.family?'<span class="familyTag">'+o.family+'</span>':''))+'</span></button>').join('');
 $('#scene').innerHTML=content+'<div class="choices">'+list+'</div><p class="footnote">'+(edition>=3?'以上为估计范围，实际收支取决于行情和能干多少天活。':'点方案可预览账本变化。')+'确认后进入'+(edition===6&&(n===7||n===11)?'年末安排，再投票。':n%4===3?'年末大选。':edition>=4&&n===0?'收益分配法表决。':'下一年。')+'</p>';
 document.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{
  const idx=+b.dataset.opt,o=page.choices[idx],neg=['cash','fund','bank'].filter(k=>o.d[k]&&s[k]+o.d[k]<0);
  if(edition>=3)pop('年度决定 · '+(2030+n)+' 年','<h2>'+o.title+'</h2><p>'+o.desc+'</p>'+(edition===6?confirm6(s,n,o):'')+'<div class="prediction">预计变化'+ranges(o,true)+'</div><p class="footnote">市场有五档，平年最常见。确认后揭晓实际结果。</p>'+actionButtons('再想一想','确认方案'));
  else pop('年度决定 · '+(2030+n)+' 年','<h2>'+o.title+'</h2><p>'+o.desc+'</p>'+delta(o.d)+(o.bill?'<div class="bill"><b>林家账本</b>　'+o.bill+'</div>':'')+(o.flag?'<p class="footnote">'+o.flag+'</p>':'')+(neg.length?'<p class="neg">'+neg.map(k=>names[k]).join('、')+'将出现透支，负数表示欠款。</p>':'')+actionButtons('再想一想','确认方案'));
  choose(()=>advance(idx));chime([330])
 });
}
function tally(b,v){
 const a=v?v.a:b.total,num=v?100:99,groups=v?v.group:b.counts;
 return '<div class="votes"><div class="line"><span class="major">港湾党 '+a+' 票</span><span class="minor">新航党 '+(num-a)+' 票</span></div><div class="tally" aria-hidden="true">'+Array.from({length:100},(_,i)=>'<i class="'+(i>=num?'vacant':i<a?'sea':'')+'"></i>').join('')+'</div><small>'+(v?'最终票数':'其余 99 人的投票意向，空格是你的一票')+'</small><details><summary>各阶层'+(v?'投票结果':'投票意向')+'</summary><table><thead><tr><th>净资产分组</th><th>港湾党</th><th>新航党</th></tr></thead><tbody>'+groups.map((x,j)=>'<tr><td>'+['前 10%','中间 80%','后 10%'][j]+'</td><td>'+x+'</td><td>'+((v?[10,80,10]:b.sizes)[j]-x)+'</td></tr>').join('')+'</tbody></table><p class="footnote">中间群体看重岗位、运力和市财政。两端的选民分别更看重企业经营和工作保障。你的票计入'+['中间组','后 10%','前 10%'][term]+'。</p></details></div>';
}
function votingMemory(){
 const range=log.slice(-4),startOf=term?log[term*5-1].s:start(edition);
 const first=range[0];
 const who=roles[term].short;
 const why=term===0?'本港从 1,000 岗变成 '+s.jobs+' 岗，市财政现有 '+s.fund+' 万。胜方的竞选承诺还要花一笔钱。':term===1?'林家从 '+startOf.cash+' 万到 '+s.cash+' 万，住进了'+s.house+'。'+(s.loan?'周转款本息还有 '+s.loan+' 万。':'没有周转款。'):'公司现金从 '+startOf.bank+' 万变成 '+s.bank+' 万，周家持股 '+s.share+'%。';
 return '<div class="electionNote">'+first.year+' 年，'+who+'选择「'+first.title+'」。四年过去，'+why+'</div>';
}
function election(){
 const b=ballot(s,term);
 $('#scene').innerHTML=(edition===6&&term>0?orderNote6(s,term):actual(last()))+sub('北汐市 · 投票站','现任 · '+parties[s.party])+'<h1>这一票，你投给谁？</h1>'+votingMemory()+'<p>全市 100 票，你手里只有 1 票。平票由在野的'+parties[1-s.party]+'上台。获胜方立即兑现承诺，然后核对本届目标。</p>'+pollView(s,term,log,true)+'<div class="choices">'+b.tickets.map((ticket,i)=>'<button class="option" data-vote="'+i+'"><span class="optLetter">'+['港','新'][i]+'</span><span><span class="optTop"><b>'+ticket.title+' · '+ticket.slogan+'</b>'+(past&&past.end.votes[term].choice===i?'<span class="mi">上局的一票</span>':'')+'</span><span class="optText">'+(ticket.pitch||ticket.desc)+'</span></span></button>').join('')+'</div>';
 document.querySelectorAll('[data-vote]').forEach(btn=>btn.onclick=()=>{
  let idx=+btn.dataset.vote,p=b.tickets[idx];
  pop('确认选票','<h2>投给'+p.title+'？</h2><p>只有当这个党胜选，承诺才会兑现。</p><p>'+(p.pitch||p.desc)+'</p>'+actionButtons('重选','投下这一票'));
  choose(()=>advance(idx));chime([440])
 });
}
function report(){
 const v=s.votes[term],line=parties[v.winner]+(v.inc===v.winner?'连任':'上台');
 $('#scene').innerHTML=sub('市政选举 · 开票结果',termNames[term])+'<h1>'+(v.a===50?'平票换届，':'')+line+'</h1><p>'+last().detail+'</p>'+tally(null,v)+'<p>'+(v.pivot?'如果你改投另一党，选举结果就会翻转。':'即使你改投另一党，本届的胜方也不会改变。')+'</p><div class="report"><h2>'+resultTitle(v)+'</h2>'+checks(v)+'<p class="footnote">成绩在本届结算时记下。往后的处境仍会改变。</p></div>'+continueButton(mayorView()?'换位 · 去第七码头':term<2?'换位 · 成为'+roles[term+1].short:'回看北汐十二年');
 $('#next').onclick=()=>advance(2);
}
function handoff(){
 $('#scene').innerHTML=sub('下一届 · 身份交接',parties[s.party]+'执政')+'<h1>'+['','从市政厅到第七码头','从工人席到董事席'][term]+'</h1><p class="lead">'+(edition>=4?change4(s,term):explain(s,term))+'</p><div class="report"><h2>你留下的决定</h2>'+log.slice(-5).map((l,i)=>'<details><summary>'+l.year+' 年'+(l.v?'末':'')+' · '+l.title+'</summary><p>'+l.detail+(l.bill?' '+l.bill:'')+'</p></details>').join('')+'</div>'+(edition===6&&term===2?orderNote6(s,1):'')+continueButton('以'+roles[term].short+'的身份继续');
 $('#next').onclick=()=>advance(3);
}
function compareEnd(){
 if(!past)return '';
 let old=past.end,first=log.findIndex((r,i)=>r.title!==past.log[i].title||r.v?.choice!==past.log[i].v?.choice);
 if(first===-1&&edition===6&&(old.workerPlan!==s.workerPlan||old.creditPlan!==s.creditPlan))return '<div class="report"><h2>同样的十二年，不同的打算</h2><p>2041 年的账面结果相同。你改了'+(old.workerPlan!==s.workerPlan?'林家的安排':'')+(old.creditPlan!==s.creditPlan?'周家的担保':'')+'。这是上一次的来信，本局来信在页末。</p>'+letterEntry(encodePlay(past.commands,6,seed))+'</div>';
 if(first===-1)return '<div class="report"><h2>两次选择完全一样</h2><p>两个北汐走到了同一个结局。</p></div>';
 let diff=log[first],prev=past.log[first],pick=r=>r.v?'投给'+parties[r.v.choice]:r.title;
 const keys=['jobs','fund','cap','cash','bank','share'];
 return '<div class="report"><h2>和上一次的北汐相比</h2><p>两局从 '+diff.year+' 年'+(diff.v?'的投票':'')+'开始不同。上次你选了「'+pick(prev)+'」，这次选了「'+pick(diff)+'」。表中包含此后所有决定的影响。</p><div class="scroller"><table><thead><tr><th>2041 年</th><th>上次</th><th>这次</th><th>变化</th></tr></thead><tbody>'+keys.map(k=>'<tr><td>'+names[k]+'</td><td>'+amount(k,old[k])+'</td><td>'+amount(k,s[k])+'</td><td>'+(old[k]===s[k]?'持平':signed(k,cent(s[k]-old[k])))+'</td></tr>').join('')+'</tbody></table></div><p class="footnote">林家住房　'+(old.house===s.house?'两次都是'+s.house:'上次为'+old.house+'，这次为'+s.house)+'。</p></div>';
}
function branch(){
 if([13,14,15,16].includes(activeRules91))return branch13();
 pop('改写历史','<h2>你想从哪一届重玩？</h2><p>起点之前的决定全部保留。这次的选项会标注你上次的选择，终局再对比两座城市。改写历史会保留当年的市场和运气，方便比较。点「重新开局」才会重新抽取。</p><div class="choices">'+roles.map((p,t)=>'<button class="option" data-branch="'+t+'"><span class="optLetter">'+(t+1)+'</span><span><b>'+(2030+t*4)+' 年 · '+p.short+'</b><span class="optText">'+['重做市长的决定。','沿用市长的四年政策和选举结果。','沿用前两届的决定，重新接管公司。'][t]+'</span></span></button>').join('')+'</div>');
 modal.querySelectorAll('[data-branch]').forEach(btn=>btn.onclick=()=>{
  const t=+btn.dataset.branch;
  modal.close();remember(commands);commands=commands.slice(0,t*7+(t>0&&edition>=4?1:0)+(t>0&&edition===7?1:0)+(t===2&&edition>=6?1:0));read(commands);save();render();window.scrollTo(0,0);chime([494,392,330]);
 });
}
function ending(){
 let v=s.votes;
 const jobs=s.jobs-1000,cap=s.cap-100;
 const h={s,log,moves:commands},story=epilogue(h);
 const endWord=cap>0&&jobs<0?'货运量的上限提高了，码头的岗位却少了':s.fund<0?'码头还在运转，市政府还欠着钱':s.house==='自住房'&&s.cash>=0?'港口变了，林家也有了自己的家':'最后一班船离港之后';
 $('#scene').innerHTML=sub('终局 · 北汐市志','2041 年末')+'<h1>'+story.title+'</h1><p class="lead">'+story.lead+'</p>'+(edition===6?jump6():'')+outlook(h)+cashLedger(h)+(edition>=3?'':'<div class="report"><h2>'+endWord+'</h2></div><p>十二年里，北汐的年运力从 100 万吨变成 '+s.cap+' 万吨，本港岗位从 1,000 个变成 '+s.jobs+' 个。'+('2040 年验收时，年运力为 '+log.find(l=>l.year===2040).s.cap+' 万吨，'+(s.renew?'达到 150 万吨的门槛，船东签了长约。':'没达到 150 万吨的门槛，船东只留下短单。')+(s.party===1?'最后 8 万吨是 2041 年大选后才增加的。':''))+'</p>')+
 compareEnd()+v.map((r,t)=>'<div class="report"><h2>'+roles[t].short+' · '+resultTitle(r)+'</h2><p>你投给了'+parties[r.choice]+'，'+parties[r.winner]+'以 '+(r.winner?100-r.a:r.a)+' 票'+(r.a===50?'平票换届。':'胜选。')+'</p>'+(edition>=3?'':'<p>'+[
 '市财政起初有 1,000 万，如今'+(s.fund<0?'欠下 '+(-s.fund):'结余 '+s.fund)+' 万。'+(s.price===22?'当年的土地拍卖让林家的首付门槛提高了 4 万。':s.price===12?'合作住房把林家的首付门槛降低了 6 万。':'旧仓库作为货运站留到了今天。'),
 '林家现在住在'+s.house+'，'+(s.cash<0?'透支 '+(-s.cash):'结余 '+s.cash)+' 万。'+(s.union?(s.track.includes('out')?'集体合同让公司付了 240 万补偿。':'集体合同一直有效。'):'工人没能签下集体合同。')+(s.coop?(s.track.includes('local')?'修理铺拿到了港口的十年订单。':'合作社开了起来，却没有拿到十年订单。'):''),
 '周家从 56% 持股变为 '+s.share+'%，'+(s.share>50?'保有绝对控股权。':'失去了绝对控股权。')+'公司'+(s.bank<0?'透支 '+(-s.bank):'账上有 '+s.bank)+' 万。'
 ][t]+'</p>')+'<details><summary>查看当届目标</summary>'+checks(r)+'</details></div>').join('')+
 (edition===6?orders6(s):'')+codeCard(encodePlay(commands,edition,seed))+'<div class="confirm"><button class="plain" id="look">查阅城市档案</button><button class="primary" id="again">改写历史</button></div>'+letterEntry(encodePlay(commands,edition,seed));
 if(edition<6)$('#scene').insertAdjacentHTML('afterbegin','<div class="legacy">'+versionName(edition)+'结局已保留。<button class="link" data-update>开始第十六版</button></div>');
 $('#look').onclick=ledger;$('#again').onclick=branch;
}
function render(){
 document.body?.classList.toggle('e7',edition===7);
 if(edition===7){
  if([13,14,15,16].includes(activeRules91)&&mode==="goal")return chooseGoal13($('#scene'),game13);
  render7();
  if(activeRules91!==16)$('#scene').insertAdjacentHTML('afterbegin','<div class="resuming11">正在续玩'+(activeRules91===15?'第十五版':activeRules91===14?'第十四版':activeRules91===13?'第十三版':activeRules91===111?'11.1':activeRules91===11?'第十一版':activeRules91===91?'第十版':'9.0 原局')+'<button class="link" data-update>新开一局 · 第十六版</button></div>');
  return;
 }
 let y=2030+s.track.length-(['vote','result','end','mandate'].includes(mode)?1:0);
 $('#year').innerHTML=digit(y);$('#place').textContent='北汐市 · '+(mode==='vote'?'投票站':mode==='end'?'第七码头':['市政厅','第七码头','港口公司'][term]);
 let active=y-2030;
 $('#timeline').innerHTML=['市长','理货员','大股东'].map((a,t)=>'<div class="'+(t===term?'cur':'')+'">'+a+'<span class="ticks">'+[0,1,2,3].map(i=>'<i class="'+(t*4+i===active&&mode!=='end'?'on':t*4+i<s.track.length?'past':'')+'"></i>').join('')+'</span></div>').join('');
 sceneSky();sidebar(term,y);({mandate:mandate6,year:yearPage,law:lawPage,vote:election,result:report,handoff,end:ending})[mode]();
 if(edition===6)$('#scene').insertAdjacentHTML('afterbegin','<div class="legacy">正在续玩第六版。<button class="link" data-update>开始第十六版</button></div>');
}
function ledger(){
 if(edition===7)return ledger7();
 const ks=mayorView()?['jobs','cap','fund','bank']:['jobs','cap','fund','cash','bank','share'];
 const records=[{year:'开局',s:start()},...log];
 pop('北汐市 · 城市档案',(edition>=4?'<button class="plain stretch" data-economy>逐年收支 · 税收、分红、房价与货运</button>':'')+'<h2>历年账本</h2><p>每年记一次决策，再单列选后变化。金额单位为万，运力是每年可装卸的万吨数。负余额表示透支。</p><div class="scroller"><table><thead><tr><th>年份</th>'+ks.map(k=>'<th>'+names[k]+'</th>').join('')+'</tr></thead><tbody>'+records.map(l=>'<tr><td>'+l.year+(l.v?' 选后':'')+'</td>'+ks.map(k=>'<td>'+l.s[k]+(k==='share'?'%':'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="footnote">首付 '+s.price+' 万'+(mayorView()?'':' · 家庭周转款 '+s.loan+' 万')+' · 港企定期借款本息 '+s.debt+' 万</p><p class="footnote">当前执政 · '+parties[s.party]+'　'+(s.union?'集体合同已签':'暂无集体合同')+'　'+(s.coop?'已设维修合作社':'尚无维修合作社')+'</p><h3>三届选举</h3>'+(s.votes.length?s.votes.map((v,t)=>'<details><summary>'+(2033+4*t)+' 年 · '+parties[v.winner]+'胜选　'+(v.winner?100-v.a:v.a)+' 比 '+(v.winner?v.a:100-v.a)+'</summary><p>你以'+roles[t].short+'的身份投给了'+parties[v.choice]+'。'+(v.pivot?'改投会翻转结果。':'改投也不会改变结果。')+'</p><p>港湾党在前 10% 家庭中得 '+v.group[0]+' 票，中间 80% 得 '+v.group[1]+' 票，后 10% 得 '+v.group[2]+' 票。其余选票归新航党。</p></details>').join(''):'<p>第一届选举将在 2033 年末举行。</p>')+(edition===6&&s.workerPlan!==undefined?orderNote6(s,1)+(s.creditPlan!==undefined?orderNote6(s,2):''):'')+'<h3>决策记录</h3>'+(log.length?log.slice().reverse().map(l=>'<details><summary>'+l.year+(l.v?' 年末':' 年')+' · '+l.title+'</summary><p>'+l.detail+'</p>'+(l.bill?'<p>'+l.bill+'</p>':'')+impact(l.d)+'</details>').join(''):'<p>本届的第一个方案还在等你签字。</p>'),true);
}
$('#ledgerBtn').onclick=ledger;
$('#helpBtn').onclick=()=>[13,14,15,16].includes(activeRules91)?help13():edition===7?help7():edition===6?help6():edition>=5?help5():edition>=4?help4():pop('一人一票 · 玩法','<h2>三个身份，同一座城</h2><p>先当四年市长，再做四年码头工人，最后接管港口四年。每年选一个方案，每四年投一票。换人时，账本、政策和合同都会留下来。</p><div class="periods">'+roles.map((p,i)=>'<div>'+portrait(i)+'<b>'+p.short+'</b><small>'+p.job+'<br>'+(2030+4*i)+' — '+(2033+4*i)+'</small></div>').join('')+'</div><h3>怎么做决定？</h3><p>第三版先看趋势和预计范围，确认才会结算。一般行情最常见，两端行情各约一成。林川能否排上班还要看政策、技能、订单和当年的求职情况。颜色只表示增减。城市档案能查每一年的实际结果。</p><h3>谁会当选？</h3><p>全市有 100 票。你始终只有一票，市长也能投给在野党。其他人根据就业、财政、港口经营和各自的处境投票，平票则换届。民调可以展开，查看各阶层最在意的往事。票数在投票后公布。</p><h3>怎样算赢？</h3><p>胜方立即兑现承诺，再结算这一届的三项目标。没完成也能继续。三届各自记分，早年的决定也可能让后面的目标无法全部达成。终局可用同样的行情改写历史，检验另一项选择。重新开局会换一组行情。</p><h3>账本如何理解？</h3><p>岗位指本港及配套工作，运力指一年最多能装卸多少货。金额以万为单位，只记事件造成的净变化，普通收支已相抵。余额允许透支，定期借款另列。家庭分组按开局净资产固定。第二、三版中，即使换到周家，林家的工资、房租或月供也会逐年结算。房贷每年偿还 1 万本金，首付和已还本金不计入现金。旧存档沿用当时的规则。每届开始时的民调不含你，胜方兑现承诺后，下一届选民还会重新评估新政府。</p><details><summary>林家这么难攒钱，有模拟依据吗？</summary><p>用百年模型中有 AI、允许投票决定分红的情景重跑 1,200 个经济体。2034 年初净财富后 10% 的 12,000 户中，79.9% 在随后四年有净结余，但 61.2% 至少一年入不敷出。四年累计结余的中位数只有起点一年收入的 6.4%。到 2037 年末，93.7% 仍处于净财富后 20%。</p><p>原模型跟踪劳动报酬，无法直接推算求职录用率。北汐把这种不稳定性转成了待业、零工和全年稳定就业。具体机会与金额是为游戏设计的，没有按真实家庭数据校准。</p></details><p class="footnote">本局数字和投票规则均为虚构。进度和已完成的结局只保存在本机浏览器。第三次开票后，点「存档」查看，复制复盘码可在别处查看结局。</p>'+continueButton('回到游戏'));
modal.addEventListener('click',e=>{if(e.target.id==='exitHelp')modal.close()});
save();render();

// A replay link lives entirely in the fragment. Loading one never replaces
// the active game. Use only a canonical, validated code for the generated UI.
function openReplayLink(){
 const hash=location.hash;
 const read=hash.startsWith('#letter=');
 if((!read&&!hash.startsWith('#replay='))||hash.length>56)return;
 let h;
 try{h=replayCode(hash.slice(8))}catch{return}
 replayView(h.code);
 if(read)modal.querySelector('[data-mail6]')?.click();
}
window.addEventListener('hashchange',openReplayLink);
openReplayLink();
