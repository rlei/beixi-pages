'use strict';
const saveKey='beixi-16-active',vaultKey='beixi-9-completed',oldKey='beixi-9-old';
let activeRules91=16;
let s,log,term,mode,commands=[],past=null,edition=7,seed=newSeed();
let archive=[],storageProblem=false,invalidSave=false;
function read(actions){if(edition===7&&[13,14,15,16].includes(activeRules91)){game13=BX13.play(seed,actions,activeRules91);({s,term,mode,log}=game13);return}({s,term,mode,log}=simulate(actions,edition,seed,activeRules91))}
function previous(seq,v){
 const obj=[13,14,15,16].includes(activeRules91)?BX13.play(seed,seq,activeRules91):simulate(seq,v,seed,activeRules91);
 if(obj.mode!=='end')throw Error('not finished');
 return {commands:seq.slice(),end:obj.s,log:obj.log};
}
function remember(seq){past=previous(seq,edition)}
function localRead(key){
 try{return JSON.parse(localStorage.getItem(key)||'null')}
 catch{storageProblem=true;return null}
}
function include(code){
 if(!code||archive.includes(code))return;
 replayCode(code);
 archive.unshift(code);
}
function initSave(){
 const own=localRead(vaultKey);
 // Keep the new campaign in its own slot. Import completed codes only, never
 // reinterpret a legacy mayoral ballot as a campaign promise.
 const legacy=localRead('beixi-12-completed-v2');
 const prior82=localRead('beixi-82-completed');
 const cache=[...new Set([...(Array.isArray(own)?own:[]),...(Array.isArray(prior82)?prior82:[]),...(Array.isArray(legacy)?legacy:[])])];
 if(Array.isArray(cache))for(const item of cache.slice().reverse()){
  try{if(typeof item==='string')include(replayCode(item).code)}catch{storageProblem=true}
 }
 const old=localRead(oldKey),active=localRead(saveKey)||localRead('beixi-15-active')||localRead('beixi-14-active')||localRead('beixi-13-active')||localRead('beixi-9-active');
 // Read the original slot without ever writing to it.
 if(old&&(!active||!Array.isArray(cache))){
  for(const entry of [old.past,Array.isArray(old)?old:old.moves]){
   if(entry?.length>=19)try{simulate(entry,1);include(encodePlay(entry,1))}catch{storageProblem=true}
  }
 }
 const value=active||old;
 if(value)try{
   commands=Array.isArray(value)?value:value.moves;
   edition=active?active.edition:1;
   activeRules91=active&&(commands.length||value.past)?(active.rules===16?16:active.rules===15?15:active.rules===14?14:active.rules===13?13:active.rules===111?111:active.rules===11?11:active.rules===91?91:9):16;
   if(edition>=3){
    if(!Number.isInteger(value.seed))throw Error('seed');
    seed=value.seed;
   }
   if(!commands.length&&!value.past)edition=7;
   if(value.past)past=previous(value.past,edition);
   read(commands);
   if(past)include(encodePlay(past.commands,edition,seed,activeRules91));
   if(commands.length>=([13,14,15,16].includes(activeRules91)?(activeRules91===16?29:28):edition===7?23:edition>=6?22:edition>=4?20:19))include(encodePlay(commands,edition,seed,activeRules91));
   if(edition===6&&mode==='end'||edition===7&&activeRules91!==16&&mode==='end'){commands=[];past=null;edition=7;activeRules91=16;seed=newSeed();read([])}
   return;
 }catch{invalidSave=true}
 commands=[];edition=7;activeRules91=16;past=null;read([]);
}
function save(){
 if(invalidSave){$('#save').textContent='有一份进度无法读取，尚未覆盖。';return}
 if(commands.length>=([13,14,15,16].includes(activeRules91)?(activeRules91===16?29:28):edition===7?23:edition>=6?22:edition>=4?20:19)){
  const code=encodePlay(commands,edition,seed,activeRules91);
  include(code);
  // A previous migration put imported records ahead of the actual ending.
  // Also promote an ending reached again after a replay, without duplicating it.
  const at=archive.indexOf(code);
  if(at>0)archive.unshift(...archive.splice(at,1));
 }
 try{
  localStorage.setItem(vaultKey,JSON.stringify(archive));
  localStorage.setItem(saveKey,JSON.stringify({edition,seed,rules:activeRules91,moves:commands,past:past?.commands}));
  $('#save').textContent=(edition<7?versionName(edition)+'存档 · ':past?'对照重玩 · ':activeRules91===16?'北汐 第十六版 · ':activeRules91===15?'北汐 第十五版 · ':activeRules91===14?'北汐 第十四版 · ':activeRules91===13?'北汐 第十三版 · ':activeRules91===111?'北汐 11.1 · ':activeRules91===11?'北汐 第十一版 · ':activeRules91===91?'北汐 第十版 · ':'北汐 9.0 原局 · ')+(commands.length?'仅保存在当前浏览器':'约 10 分钟 · 自动存档');
 }catch{storageProblem=true}
 if(storageProblem)$('#save').textContent='本机存档可能不可用，请保留复盘码';
}
function codeCard(code){
 return '<div class="codeBox"><label>本局复盘码<input class="code" readonly aria-label="本局复盘码" value="'+code+'"></label><button class="plain" data-copy>复制复盘码</button><small role="status">含版本、选择和本局随机种子。换浏览器前请自行保留。</small></div>';
}
async function copyCode(button){
 const box=button.parentElement,input=box.querySelector('input'),code=box.querySelector('code'),status=button.nextElementSibling;
 try{await navigator.clipboard.writeText(input?input.value:code.textContent);status.textContent='已复制。可以在「存档」中还原。'}
 catch{
  if(input){input.focus();input.select();input.setSelectionRange(0,input.value.length)}
  status.textContent='长按复盘码即可复制。';
 }
}
document.addEventListener('click',e=>{
 let button=e.target.closest('[data-copy]');
 if(button)copyCode(button);
});
function replayView(code){
 if(/^BX1[3456]-/.test(code.trim().toUpperCase())){const h=replayCode(code);pop('存档 · '+edition13(h.version),end13(h,true)+'<button class="plain stretch" id="backList">返回存档</button>',true);$('#backList').onclick=pastList;return}
 const h=replayCode(code),x=h.s,story=epilogue(h);
 if(x.edition===7){
  pop(x.civic?(h.code.startsWith('BX111-')?'存档 · 11.1':h.code.startsWith('BX11-')?'存档 · 第十一版':h.code.startsWith('BX91-')?'存档 · 第十版原局':'存档 · 9.0 原局'):x.ward?'存档 · 街坊版 8.2':'存档 · 第七版原局',final7(h,true)+'<button class="plain stretch" id="backList">返回存档</button>',true);
  $('#backList').onclick=pastList;return;
 }
 const choices=h.log.map(l=>'<details><summary>'+l.year+(l.v?' 年末 · 投给'+parties[l.v.choice]:' 年 · '+l.title)+'</summary><p>'+l.detail+'</p>'+(l.bill?'<p>'+l.bill+'</p>':'')+impact(l.d)+'</details>').join('');
 const termList=x.votes.map((v,t)=>'<p>'+roles[t].short+' · '+resultTitle(v)+'　'+parties[v.winner]+'胜选</p>').join('');
 pop('存档 · '+versionName(x.edition),'<h2>'+story.title+'</h2><p>'+story.lead+'</p>'+(x.edition===6?jump6():'')+'<p>林家住在'+x.house+'，'+money(x.cash)+'。全市 '+x.jobs+' 个岗位，市财政'+money(x.fund)+'。周家持股 '+x.share+'%，港企'+money(x.bank)+'。</p>'+outlook(h)+cashLedger(h)+codeCard(h.code)+(x.edition===6?orders6(x):'')+'<h3>三届结果</h3>'+termList+'<h3>当年都选了什么？</h3>'+choices+letterEntry(h.code)+'<button class="plain stretch" id="backList">返回存档</button>',true);
 $('#backList').onclick=pastList;
}
const exampleCode='BX3-IA8KI3-ABBCG-BBBCG-CACCX';
// A read receipt contains the original code, even when the completed list
// has disappeared. Some letters came from shared links, so keep them separate.
function extraLetters10(){
 const prefix=seenKey6('82-'),found=new Set();
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);
   if(!key?.startsWith(prefix))continue;
   const code=key.slice(prefix.length);
   if(!/^BX(?:91?|111?|13|14|15|16)-/.test(code)||code.length>48||archive.includes(code)||localStorage.getItem(key)!=='1')continue;
   try{if(replayCode(code).code===code)found.add(code)}catch{}
  }
 }catch{} // Private browsing can deny access. In-memory endings remain usable.
 return [...found];
}
function pastList(){
 const letters=extraLetters10(),codes=archive.concat(letters);
 const lines=codes.map((code,i)=>{
   if(/^BX1[3456]-/.test(code)){const g=BX13.decode(code).moves;return '<button class="historyLine" data-read="'+i+'"><b>'+edition13(+code.slice(2,4))+' · '+[0,10,20].map((j,t)=>BX13.goalNames(+code.slice(2,4))[t][g[j]]).join(' / ')+'</b><small>'+code+'</small></button>'}
   const h=replayCode(code),x=h.s,story=epilogue(h);
   return '<button class="historyLine" data-read="'+i+'"><b>'+(x.civic?(h.code.startsWith('BX111-')?'北汐 11.1':h.code.startsWith('BX11-')?'北汐 第十一版':h.code.startsWith('BX91-')?'北汐 第十版':'北汐 9.0 原局'):x.ward?'街坊版 8.2':versionName(x.edition))+' · '+(story.status?story.status+' · ':'')+story.title+'</b><span>'+x.house+' · 林家'+money(x.cash)+' · '+x.jobs+' 个岗位</span><small>'+code+'</small></button>';
 });
 const recent=archive.length?'<h3>最近完成的一局</h3>'+lines[0]+(archive.length>1?'<details><summary>更早的记录 · '+(archive.length-1)+' 局</summary>'+lines.slice(1,archive.length).join('')+'</details>':''):'<p>这个浏览器还没有找到完整结局。</p>';
 const extras=letters.length?'<details'+(archive.length?'':' open')+'><summary>读过的来信 · '+letters.length+' 封</summary><p>这些来信没有对应的本机存档，也可能是从别人分享的链接打开的。</p>'+lines.slice(archive.length).join('')+'</details>':'';
 const standby=edition<7||activeRules91!==16?'<button id="newEdition" class="plain stretch">新开一局 · 第十六版</button>':'';
 pop('存档 · 本机档案','<h2>保存和查看游戏记录</h2><p>第三次开票后自动保存。复盘码里有本局的随机种子和每次选择。换浏览器或清除网站数据前，请先复制复盘码。</p>'+recent+extras+standby+'<button class="historyLine" data-try82><b>只试一晚 · 市长的最后一场演讲</b><span>在同一批选民面前，试试三种竞选承诺。</span></button>'+
 '<form id="lookup"><label for="routeCode">用复盘码查看结局</label><div class="lookup"><input class="code" id="routeCode" placeholder="BX16-… 或旧版复盘码" maxlength="48" autocomplete="off" spellcheck="false"><button class="primary">查看</button></div><small id="lookupMsg" role="status">不会覆盖当前进度。旧版复盘码按当时的规则结算。</small></form>'+samples6()+'<details><summary>看第五版示例 · 三条共赢路线和两种困局</summary><p>示例只供查看，不会覆盖进度。示例取自第五版推演，换一批行情结果也会变。</p>'+exampleList5()+'</details><button class="plain stretch" id="example">查看第三版示例 · 一张外包合同</button>',true);
 modal.querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.read;
  replayView(codes[i]);
  if(i>=archive.length)modal.querySelector('[data-mail6]')?.click();
 });
 $('#example').onclick=()=>replayView(exampleCode);
 if($('#newEdition'))$('#newEdition').onclick=reset;
 $('#lookup').onsubmit=e=>{
   e.preventDefault();try{replayView($('#routeCode').value)}catch{$('#lookupMsg').textContent='无法还原，请核对复盘码和版本。'}
 };
}
