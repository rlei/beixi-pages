'use strict';
function canvass82(x,t){
 const pulse=Ward82.electors(x,t,0,false);
 const text=pulse.groups.map(g=>{
   const reason=Object.entries(g.why).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
   const lead=reason[0],counter=reason.find(z=>z[1]*lead[1]<0);
   const v=leaning(g.total/g.n);
   const why=([issue,weight],other=false)=>{
     const party=parties[+(weight<0)];
     return issue==='响应工会的团结投票'?'工会号召大家投给'+party+'，一些工友愿意听工会的建议。':(other?'也有人更在意':'这些家庭最在意')+'「'+issue+'」，更倾向投给'+party+'。'
   };
   return '<p><b>'+g.name+' · '+v+'</b>'+why(lead)+(counter?why(counter,true):'')+'</p>';
 });
 const u=pulse.call;
 const notice=u?'<section class="notice11"><b>工会团结投票 · 支持'+parties[u.party]+'</b>'+u.reason+'每人仍然只有一票，是否响应由自己决定。</section>':x.v11&&t?'<p>当年没签集体合同，工会这次不统一表态。</p>':'';
 return {title:leaning(pulse.expect),body:notice+text[1]+'<details><summary>其他家庭怎么想？</summary>'+text[0]+text[2]+text[3]+'</details>'};
}
function mayor82(x){
 const poll=canvass82(x,0);
 return {pic:2,mayor:true,title:'投票前，要追加竞选承诺吗？',body:'新航党主张扩建港口，你承诺给社区服务拨款。市里还要不要再花钱帮失业工人？',poll:'<b>当前民调 · '+poll.title+'</b>'+poll.body,choices:Ward82.campaigns.map(c=>({title:c.name,desc:c.desc}))};
}
function result82(t,x){
 const v=x.votes[t],won=v.winner===0,j=101-v.a;
 const note=v.paid&&v.campaign===1?'市政府追加 96 万，新开 42 个岗位。':v.paid&&v.campaign===2?'市政府再出 40 万，港企出 86 万，留出 22 个带薪实训岗。':'';
 const votes=v.groups.map((g,i)=>[Ward82.classes[i],g.g,g.n-g.g]).concat([['三位主角',v.roles.filter(y=>!y).length,v.roles.filter(Boolean).length]]);
 const rn=t===0?'竞选之夜 · '+Ward82.campaigns[v.campaign].name:v.pivot?'你这一票决定了谁当选':'你投给了'+parties[v.choice];
 const award=x.civic&&t&&x.votes[t].limited?'预算受限，胜选方只能兑现部分承诺。':won?'市里拨款购买社区服务。'+note:'新航党拨款扩建，备用泊位开放。'+(t===0&&v.campaign?'你的追加承诺没有生效。':'');
 const check=typeof game13!=='undefined'&&[13,14,15,16].includes(activeRules91)&&x===game13.s?result13(t,x):t===1?homeResult10(x):checks7(v);
 const swing=t?v.groups.reduce((n,r)=>n+r.switches,0):0;
 return '<div class="q7"><div class="kicker7">'+rn+'</div><h1>'+parties[v.winner]+'胜选</h1><div class="votes bVotes"><div class="line"><span class="major">港湾党 '+v.a+' 票</span><span class="minor">新航党 '+j+' 票</span></div><div class="voteTrack"><i style="width:'+100*v.a/101+'%"></i></div></div><p>'+award+'</p>'+(v.union11?'<section class="notice11">'+unionResult11(v)+'</section>':'')+check+'<details class="fine7"><summary>'+(t?'有 '+swing+' 户街坊改投了另一党':'按家庭经济状况看票数')+'</summary>'+table6(['选民','港湾党','新航党'],votes)+'<p>居民按 2030 年的家庭经济状况分组。另有三张票来自'+(t===0?'市长、工人和港企股东。':'沈岚、林川和周砚。')+'</p></details><button class="primary stretch" data-next7="2">'+['换位 · 去码头','换位 · 进董事会','翻开十二年的账本'][t]+'　→</button></div>';
}
function trial82(previous=[]){
 const opening=simulate([2,0,1,0,1,1],7,8000068,9),x=opening.s;
 const q=mayor82(x);
 function choosePlan(k){
  const res=District9.election(x,0,k),after=res.s,v=after.votes[0];
  const base=District9.election(x,0,0).s.votes[0];
  const copied=previous.filter(r=>r.k!==k).concat([{k,a:v.a,fund:after.fund,bank:after.bank}]);
  const changed=v.rolls.filter((r,i)=>r.choice!==base.rolls[i].choice);
  const c=changed.filter(r=>r.choice===0),d=changed.filter(r=>r.choice===1);
  const focus=c[0]||d[0];
  const extra=v.roles.map((party,i)=>party===base.roles[i]?'':('另有一位'+['候选人','码头工人','港企股东'][i]+'改投'+parties[party]+'。')).join('');
  const t=k===0?'':('<p>与原预算比，'+c.length+' 户改投港湾党，'+d.length+' 户转向新航党。'+extra+'</p>'+(focus?'<p class="note7">'+focus.id+' 号 · '+Ward82.sectors[x.ward[focus.id-1].sector]+'家庭<br>'+(focus.choice===0?(k===1?'新增社区岗位让这户人家有了盼头':'看中了实训期间的收入'):(k===1?'担心市政府要为此借钱':'担心港企少了改造款'))+'。这次选了'+parties[focus.choice]+'。</p>':''));
  pop('试演 · 开票夜',result82(0,after).split('<button class="primary stretch"')[0]+'</div>'+t+
  table6(['已试承诺','港湾党','市财政','港企'],copied.map(v=>[['原预算','社区岗','带薪实训'][v.k],v.a+' 票',v.fund+' 万',v.bank+' 万']))+
  '<p class="footnote">只改竞选承诺，其他条件不变。表里列的是选举后市政府和港口公司各自剩下的钱。</p><button class="primary stretch" id="again82">回到演讲前，换个承诺</button><button class="plain stretch" id="close82">结束试演</button>',true);
  $('#again82').onclick=()=>trial82(copied);$('#close82').onclick=()=>modal.close();
 }
 pop('试演 · 2033 年投票前夜','<div class="q7">'+art7(2)+'<h1>'+q.title+'</h1><p>'+q.body+'</p><p class="note7">主航线'+(x.contract?'保住了':'丢了')+'。市财政还剩 '+x.fund+' 万，港企有 '+x.bank+' 万。</p><div class="poll7">'+q.poll+'</div><div class="picks7">'+q.choices.map((o,i)=>'<button class="pick7" data-trial="'+i+'"><span class="letter7">'+'ABC'[i]+'</span><span class="label7"><b>'+o.title+'</b><span>'+o.desc+'</span></span><i>›</i></button>').join('')+'</div><p class="footnote">只试这一晚，选中即开票。正式进度会保留。</p></div>',true);
 modal.querySelectorAll('[data-trial]').forEach(b=>b.onclick=()=>choosePlan(+b.dataset.trial));
}
document.addEventListener('click',e=>{if(e.target.closest('[data-try82]'))trial82()});
