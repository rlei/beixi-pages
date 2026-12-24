'use strict';
let started11=null;
function intro11(panel,x){
 const opening=stories7(x,0);
 panel.innerHTML='<section class="book11 prologue11"><div class="kicker7">2030 年初 · 市政厅</div>'+
 '<h1>隔海的码头，整夜都在卸货</h1>'+art7(4)+
 '<p>邻港用上了 AI 调度和无人吊机。船东说，四年后，谁装船快，航线就归谁。</p>'+
 '<p>你先当四年市长，再做四年码头工人，最后接管港口公司。换了身份，签过的合同、许过的承诺，都还算数。</p>'+
 '<div class="introLine11"><span>市长的第一道难题</span><strong>'+opening.title+'</strong></div>'+
 '<button type="button" class="primary stretch" data-start11>走进市政厅　→</button></section>';
 panel.querySelector('[data-start11]').onclick=()=>{started11=x.seed;render7();window.scrollTo(0,0)};
}
const fmt11=n=>cent(n).toLocaleString('zh-CN',{maximumFractionDigits:2});
const diff11=(n,unit=' 万')=>n===0?'没有变化':(n>0?'多了 ':'少了 ')+fmt11(Math.abs(n))+unit;
function alternative11(t,x,moves,rules,history){
 // Rebuild by action ID because the new law may change events and reorder options.
 // Do not guess a player's choice if a previously selected action has disappeared.
 if(!moves?.length)return '';
 const alt=x.law===2?1:2,seq=[],law=laws[alt].name;
 const prior=history.filter(l=>!l.v);
 let changed=false,other;
 for(let j=0;j<moves.length;j++){
  const h=simulate(seq,7,x.seed,rules);
  let a=moves[j];
  if(h.mode==='law')a=alt;
  if(h.mode==='year'){
   const n=h.s.track.length,opts=stories7(h.s,n).choices;
   // Two petitions can have the same port-capacity outcome but different recipients.
   const matches=opts.map((v,i)=>v.id===x.track[n]?i:-1).filter(i=>i>=0);
   const exact=matches.find(i=>opts[i].title===prior[n].title);
   const index=exact??(matches.length===1&&x.track[n]!=='wait'?matches[0]:-1);
   if(exact===undefined)changed=true;
   if(index<0)return '<details><summary>如果当年选了'+law+'</summary><p>到 '+(2030+n)+' 年，原来的选择已经行不通了。那年要面对的是「'+stories7(h.s,n).title+'」。</p></details>';
   a=index;
   if(h.s.track.length&&a!==moves[j])changed=true;
  }
  if(h.mode==='mandate'&&h.term===1&&x.v111){
   a=offers111(h.s).findIndex(v=>v.id===x.plan111.id);
   if(a<0)return '<details><summary>如果当年选了'+law+'</summary><p>到 2037 年，林家的财务状况已变，不能再办同一份合同。</p></details>';
  }
  if(!x.v111&&h.mode==='mandate'&&h.term===1&&h.s.house!=='自住房'&&a>=2)return '<details><summary>如果当年选了'+law+'</summary><p>沿用这局的行情，到 2037 年底林家已经没有自住房，没法再申请延长房贷还款期。</p></details>';
  seq.push(a);
 }
 other=simulate(seq,7,x.seed,rules).s;
 const turn=other.votes[0].winner!==x.votes[0].winner?'第一场大选也换了赢家。':'';
 const result=t===1?'林家累计领到 '+fmt11(other.eco.totalPaid)+' 万'+(alt===2?'股息':'分红')+'，手头 '+money7(other.cash)+'，比现在'+diff11(cent(other.cash-x.cash))+'。':'公司账上 '+money7(other.bank)+'，比现在'+diff11(cent(other.bank-x.bank))+'。周家持股 '+other.share+'%。';
 return '<details><summary>如果当年选了'+law+'</summary><p>沿用同一局行情，'+(changed?'按原来的决策方向重走一遍。':'其余决策方向不变。')+turn+result+'</p></details>';
}
function handoff11(t,x,history,moves,rules){
 const lin=t===1,base=history[4].s;
 const memo=(k,v,p)=>'<div class="memo11"><b>'+k+'<strong>'+v+'</strong></b><p>'+p+'</p></div>';
 let quote,rows;
 if(lin){
  quote=x.auto===0?'四年前，市长批准码头改用无人吊机。从那以后，林川和不少工友就没了固定收入。':x.auto===1?'四年前，市长同意只改造一部分泊位。林川保住了工作，但不少工友失业了。':'四年前，市长决定继续用旧吊机。林川保住了工作，邻港的机器却越装越多。';
  const d=rules===13?game13.B.linEarly:x.eco.totalPaid,aid=history[4].d.cash||0,rest=cent(x.cash-4-d-aid),gap=cent(x.price-x.cash);
  const receipts=(d?'另有'+(x.law===2?'公股股息':'市民分红')+' '+fmt11(d)+' 万。':'')+(aid?'选后又领到 '+fmt11(aid)+' 万补贴。':'');
  const land={housing:'市里给平价房留了地。',market:'市里卖了地，买房门槛抬高了。',yard:'西岸留给了货运。'}[x.track[2]];
  const course=(x.training?(x.promises?.includes('nightSchool')?'市里开了免费夜校，白天还能接点活。':'市里办了免费维修班。上课那年，生活费得自己出。'):'去技校得自付学费。')+(x.apprentice?'也能去码头当带薪学徒，边干边考。':'');
  rows=memo('家里存款',money7(x.cash),'原来有 4 万。'+(x.auto===0?'待岗后靠零活过日子，':'')+'算上日常收支和安置费用，积蓄'+diff11(rest)+'。'+receipts)+
    memo('小户型',fmt11(x.eco.home)+' 万',land+(x.eco.pop<99?'城里人少了，':x.eco.pop>101?'城里人多了，':'')+'房价比四年前的 54 万'+(x.eco.home===54?'没变':(x.eco.home>54?'高了 ':'低了 ')+fmt11(Math.abs(x.eco.home-54))+' 万')+'。首付 '+x.price+' 万，'+(gap>0?'还差 '+gap+' 万。':'家里的存款已经够了。'))+
    memo('维修证',x.skill?'已拿到':'还没考',course);
 }else{
  quote=x.exclusive?'两年前，公司给了林川一笔签约金。按合同，第二年他有稳定工作时，工资会低一档。':x.coop?'两年前，林川和工友开了维修铺。今天，报价单摆到了周砚面前。':x.union?'林川替工友签下的集体合同，今天摆在了周砚的办公桌上。':x.track[5]==='route'?'林川带着一批熟手去了邻港。周砚翻开招工名单，好几个老名字都不见了。':'当年林川在码头找工作。现在，公司要由周砚决定招多少人、哪些工作交给机器。';
  const work=x.union?'签集体合同保住了夜班，港企多付一笔工资。':'撤掉夜班省了工钱。';
  const title=rules===13&&x.law===2?'市里通过「'+lawName13(game13)+'」，周家的持股比例从 56% 降了下来。':x.law===2?'市里出资入股，周家的股份从 56% 降到 49%。':x.law===1?'当年市里决定分自动化利润，没有买公司股份。':'市里下调了企业税，没有买公司股份。';
  rows=memo('公司现金',money7(x.bank),'四年前账上 '+money7(base.bank)+'。'+work+(x.exclusive?'公司还付了签约金。':'')+'算上经营收支，四年'+diff11(cent(x.bank-base.bank))+'。')+
   memo('周家持股',x.share+'%',title+(x.share>50?'周家仍有过半表决权。':'重大决定得找其他股东商量。'))+
   memo('年货运量',x.eco.cargo+' 万吨',(x.contract?'主航线保住了。':'主航线去了邻港。')+'实际货量比四年前的 '+base.eco.cargo+' 万吨'+diff11(x.eco.cargo-base.eco.cargo,' 万吨')+'。船东验收看年运力。码头最多能装卸 '+x.cap+' 万吨，'+(x.cap<165?'还差 '+(165-x.cap)+' 万吨。':'已过 165 万吨的门槛。'));
 }
 return '<section class="book11"><div class="kicker7">'+(lin?'2034 年初 · 第一次换位':'2038 年初 · 第二次换位')+'</div><h1>现在，你是'+(lin?'林川':'周砚')+'</h1>'+art7(lin?10:15)+'<p class="quote11">'+quote+'</p>'+rows+alternative11(t,x,moves,rules,history)+'<button class="primary stretch" data-next7="3">'+(lin?'去看招工名单':'接过公司印章')+'　→</button></section>';
}

// The first atlas has the three homes over the three workplaces.
// The companion atlas supplies alternate homes, trades and job searches.
function panels11(cells,selected){
 return '<div class="trip11" role="group" aria-label="点选一家看经历">'+cells.map(([tile,label,value],i)=>{
  const alt=tile>=6,pos=alt?tile-6:tile,cols=alt?4:3;
  const xy='left:'+(-100*(pos%cols))+'%;top:'+(-100*Math.floor(pos/cols))+'%;width:'+cols*100+'%;height:'+(alt?300:200)+'%';
  return '<button type="button" aria-pressed="'+(i===selected)+'" data-family11="'+i+'"><span class="picture11" aria-hidden="true"><img src="'+atlas111[+alt]+'" style="'+xy+'" alt="" decoding="sync"></span><b>'+names6[i]+'</b><span>'+label+'</span><strong>'+fmt11(value)+' 万</strong></button>';
 }).join('')+'</div>';
}
function port11(cargo,jobs){
 const marks=[cargo/88,jobs/1000],max=Math.max(2,...marks);
 return '<div class="barhead11"><h3>'+(cargo>88?'货多了，工作呢？':'货少了，工作呢？')+'</h3><small>竖线为 2030 年初</small></div>'+
 marks.map((v,i)=>'<div class="bar11"><span>'+['货运量','岗位'][i]+'</span><div class="track11" style="--base:'+100/max+'%"><i style="width:'+100*v/max+'%"></i></div><b>'+plus(Math.round((v-1)*1000)/10)+'%</b></div>').join('')+
 '<small>年货运量从 88 万吨变为 '+cargo+' 万吨。本港岗位从 1,000 个变为 '+fmt11(jobs)+' 个。</small>';
}
function parents11(h,p){
 const x=h.s,lin=x.lin,lost=!x.votes.every(v=>v.winner===0);
 const owner=x.share>50,poor=p.rows[1].after<0||lin?.claim||lin?.board;
 const rows=[
  [lost?6:0,lost?'市长卸任':'市长连任',p.rows[0].after],
  [poor?8:x.house==='自住房'?1:x.coop?11:7,poor?(lin?.board?'暂时借住':lin?.claim?'债务重组':'资不抵债'):x.station.replace('零工 · ','零工／'),p.rows[1].after],
  [p.rows[2].after<=0?9:owner?2:10,owner?'港企控股股东':x.share?'失去控股权':'退出港企',p.rows[2].after]
 ];
 const extra=[
  (lost?'沈岚已经卸任。':'沈岚仍在市政厅工作。')+(x.fund<0?'市财政欠债 '+fmt11(-x.fund)+' 万。':'市财政还剩 '+fmt11(x.fund)+' 万。'),
  (x.house==='自住房'?'房子买下了，'+(x.loan?'首付借款还没结清。':'还得按月还房贷。'):lin?.board?'全家还借住在别人家。':lin?.firstSale?'房子卖了，如今一家人租房住。':'一家人仍在租房。')+'手头 '+money7(x.cash)+'。'+(lin?.claim?'还有 '+lin.claim+' 万旧债待还。':'')+(x.plan111?planText111(x.plan111):''),
  '周家持有港企 '+x.share+'% 的股份。公司账上 '+money7(x.bank)+'，和自家的钱分开算。'
 ];
 return '<section class="atlas11"><small>家庭净资产 · 点选一家看经历</small>'+panels11(rows,1)+p.rows.map(({before,after},i)=>'<p class="caption11" data-story11="'+i+'" '+(i===1?'':'hidden')+'>'+names6[i]+'净资产从 '+fmt11(before)+' 万变为 '+fmt11(after)+' 万。'+extra[i]+'</p>').join('')+port11(p.cargo,x.jobs)+'</section>';
}
function childrenPanel11(o,r,base=r,mask=0,who=1){
 const kids=r.youth.children,original=base.youth.children,k=kids[who],before=original[who];
 const labels=['找工作','打零工','港口物流','机电检修','专业服务','公共部门','企业管理','自己做生意','靠资本收入','市政府科员','中学教师','社区民警','驻唱歌手','自由画师','职业球员','知名歌手','知名画家','职业球星','律所实习','执业律师','住院医师培训','住院医师','医学研究生'];
 const rows=kids.map(c=>[[12,13,4,14,15,3,5,16,17,3,15,3,16,16,13,16,16,13,15,15,15,15,15][c.role],labels[c.role],c.net]);
 const work15=['考进市政府，负责窗口办事。','通过教师招聘，在中学教书。','通过招录和培训，成了社区民警。','晚上在酒吧驻唱，按场领钱。','接插画订单，每月收入不固定。','从校队走进职业球队，靠打球谋生。','靠一首走红的歌，第一次办了个人巡演。','画作在外地展出，买画的人多了起来。','从校队一路打进职业联赛，成了球队主力。','正在律所实习，还没独立接案。','在律所实习后取得执业资格，开始自己接案。','正在医院接受住院医师培训。','通过了执业考核，在医院当住院医师。','还在读医学研究生，暂时没有工资。'];
 const work=k.role>=9?work15[k.role-9]:'现在'+kinds10[k.role]+'。';
 const extra=k.leftTrack?(k.leftAfterTraining?'实习期间转了行。':'毕业后没有继续走'+(k.specialty===2?'从医':'律师')+'这条路。'):'';
 const wages=/^BX1[56]-/.test(o.code)?extra+'这一年工作收入 '+fmt11(k.wage)+' 万元，利息和股息 '+fmt11(k.passive)+' 万元。':'';
 const training=k.degree?['','职校毕业','大学毕业','在海外读完大学'][k.degree]:k.school?['','没读完职校','没读完大学','没读完海外课程'][k.school]:'没再升学';
 const help=[k.fee?'家里出了 '+fmt11(k.fee)+' 万学费':'',k.gift?'父母提前给了 '+fmt11(k.gift)+' 万现金':'',k.shares?'拿到港企股份':'',k.legacy?'继承了 '+fmt11(k.legacy)+' 万财产':''].filter(Boolean).join('，');
 const sale=o.lin9?.firstSale||r.hist.find(d=>d.sale)?.y;
 const past=who===1&&sale?'林家在 '+sale+' 年卖了房'+(r.youth.rebuy?'，'+r.youth.rebuy.y+' 年又买了房。':'。'):'';
 const delta=cent(k.net-before.net);
 const old=102-before.to,now=102-k.to;
 const impact=mask?'与原局相比，'+names6[who]+'孩子的净资产'+diff11(delta)+'，'+(old===now?'排名没变。':'从第 '+old+' 名变为第 '+now+' 名。')+(!delta&&old!==now?'其他孩子的净资产变了，名次也跟着变了。':''):'父母在 2030 年的家底排第 '+(102-k.from)+' 名。孩子 24 岁时，自己的家底排第 '+now+' 名。';
 const toggle=(bit,text)=>'<button type="button" data-alt11="'+bit+'" aria-pressed="'+!!(mask&bit)+'">'+text+'</button>';
 return '<div class="barhead11"><h3>三家的孩子，24 岁这一年</h3><small>'+(mask?'假设重演':'2061 年')+'</small></div><small>孩子个人净资产 · 点选一家看经历</small>'+
 panels11(rows,who)+'<p class="caption11">'+past+names6[who]+'的孩子'+training+'，'+work+wages+(help?help+'。':'')+'</p>'+
 '<h4>少了家里的帮助，排名会变吗？</h4><div class="lab11">'+toggle(1,'取消继承')+toggle(2,'取消提前赠与')+'</div>'+
 '<div class="rankkey11"><span>第 101 名</span><span>同龄人净资产排名</span><span>第 1 名</span></div>'+
 kids.map((v,i)=>'<div class="bar11 '+(i===who?'focus11':'')+'"><span>'+names6[i]+'</span><div class="ranking11">'+(mask?'<i style="left:'+(original[i].to-1)+'%"></i>':'')+'<b style="left:'+(v.to-1)+'%"></b></div><b>第 '+(102-v.to)+' 名</b></div>').join('')+
 '<p class="impact11" role="status">'+impact+'</p><small>'+(mask?'空心圈标出原局。':'两个选项可以同时打开。')+'全城 101 家沿用本局行情。取消继承只影响 2061 年的遗产。取消提前赠与会停掉成年时的现金和股份赠与，保留教育资助。'+(mask?'下方账本和来信仍按原局显示。':'')+'</small>';
}
function descendants11(o,r){
 return '<section class="atlas11" data-lab11="0" data-selected11="1">'+childrenPanel11(o,r)+'</section>';
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-family11],button[data-alt11]');
 if(!button)return;
 const box=button.closest('.atlas11'),d=button.dataset;
 if(!box.hasAttribute('data-lab11')){
  box.querySelectorAll('[data-family11]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  box.querySelectorAll('[data-story11]').forEach(b=>b.hidden=b.dataset.story11!==d.family11);
  return;
 }
 const ctx=visits82.get(box.closest('.futureMail'));
 if(!ctx)return;
 const who=Number(d.family11??box.dataset.selected11),mask=Number(box.dataset.lab11)^Number(d.alt11||0);
 ctx.variants11??=[ctx.y];
 if(!ctx.variants11[mask])ctx.variants11[mask]=ctx.h.z?ctx.h.settle(ctx.h.seed,true,{...(mask&1?{estate:0}:{}),noGifts:!!(mask&2)}).r:sim82(ctx.o,'E',ctx.o.tail,{detail:true,...(mask&1?{estate:0}:{}),noGifts:!!(mask&2)});
 const top=button.getBoundingClientRect().top;
 box.dataset.lab11=mask;box.dataset.selected11=who;
 box.innerHTML=childrenPanel11(ctx.o,ctx.variants11[mask],ctx.y,mask,who);
 const next=box.querySelector(d.alt11?'[data-alt11="'+d.alt11+'"]':'[data-family11="'+who+'"]');
 next.focus({preventScroll:true});
 const scroller=box.closest('dialog')||window;
 scroller.scrollBy(0,next.getBoundingClientRect().top-top);
});

const planNames111={save:'留足现金',pay:'提前还贷',defer:'暂缓还本',cross:'应聘邻港',pool:'断工互助'};
const legacyPlans111=['维持原约','应聘邻港','申请展期','跨港＋展期'];
function planText111(c,r){
 const n=c?.id;
 if(n==='pool')return '共交会费 '+fmt11(r?r.planFees:c.fees)+' 万，'+((r?r.coverPaid:c.aid)?'领到互助金 '+fmt11(r?r.coverPaid:c.aid)+' 万。':'没领过互助金。');
 if(n==='pay')return '提前还了 '+c.paid+' 万本金，按当时的利率每年少还约 '+c.cut+' 万。';
 if(n==='defer')return '头四年只付利息，另付手续费 '+fmt11(c.fees)+' 万。本金留到以后再还。';
 if(n==='save')return '林川没另签合同，留下积蓄应急。';
 const away=(c?.away||0)+(r?r.hist.filter(d=>d.station==='外地检修'||d.station==='外地零工').length:0);
 return (away?'林川有 '+away+' 年在对岸干活。':'一直没接到邻港的检修工作。')+(c?'应聘和通勤共花了 '+fmt11(r?r.planFees:c.fees)+' 万。':'');
}
function review111(o,r){
 if(!/^BX111?-/.test(o.code||''))return '';
 const c=o.plan111,k=o.workerPlan,last=r.hist.at(-1);
 let msg=c?planText111(c,r):k===0?'保留原来的工作和住房安排，没有另签跨港合同。':k&1?planText111(null,r):'';
 if(!c&&(k&2))msg+=r.refiYear?r.refiYear+' 年办成了房贷展期。':'这二十年，房贷没有展期。';
 const why=o.v111&&o.win&&!r.joint?(!r.healthy?'城市的货运、工作和财政没能同时达标。':!last.linOwner?'到 2061 年，林家没有自住房。':!r.lin3?'林家没能连续三年靠收入过日子并留够应急钱。':r.losesControl?'周家失去了控股权。':r.firm?'港企经历过重整。':last.firmCash<600?'港企留下的周转金不够。':!last.zSecure||last.zGood<3||last.zCash<3?'周家的收入和积蓄没能同时达标。':'有家庭的净资产低于开局。'):'';
 return '<section class="planReview111"><b>2037 年的打算 · '+(c?planNames111[c.id]:legacyPlans111[k])+'</b><p>'+msg+'</p>'+(why?'<p>两代共赢还差在哪儿？'+why+'</p>':'')+'<details data-check111><summary>当年换个打算，结果会怎样？</summary><div></div></details></section>';
}
function compare111({h,o,y}){
 const start=h.log[8].s,{moves,seed,live}=decodePlay(h.code);
 const names=o.v111?offers111(start).map(c=>planNames111[c.id]):legacyPlans111.slice(0,start.house==='自住房'?4:2);
 const table=names.map((name,i)=>{
  const current=i===o.workerPlan;
  let next=h,r=y;
  if(!current){
   const actions=moves.slice();actions[13]=i;
   try{next=replayCode(encodePlay(actions,7,seed,live))}catch{return [name,'后续选项改变']}
   if(next.log.some((l,j)=>j>=10&&!l.v&&l.title!==h.log[j].title))return [name,'后续选项改变'];
   const from=Ward82.pack(next);from.zhou0=prosperity4(next).rows[2].after;
   r=sim82(from,'E',o.tail,{detail:true});
  }
  return [name,fmt11(next.s.cash),fmt11(r.youth.children[1].family),r.joint?'是':'否'];
 });
 return '<small>只换林川这一步，沿用同一轮行情和其余选择。金额单位为万。</small><table><thead><tr><th>安排</th><th>2041<br>现金</th><th>2061<br>家产</th><th>两代<br>共赢</th></tr></thead><tbody>'+table.map(([name,a,b,c],i)=>'<tr'+(i===o.workerPlan?' class="chosen111"':'')+'><td>'+name+'</td>'+(c?'<td>'+a+'</td><td>'+b+'</td><td>'+c+'</td>':'<td colspan="3">'+a+'，无法直接比较</td>')+'</tr>').join('')+'</tbody></table><small>加粗的是原局。现金指林家手头的钱，家产是两代人扣除负债后的全部净资产。</small>';
}
document.addEventListener('toggle',e=>{
 const node=e.target;
 if(!node.matches?.('[data-check111]')||!node.open||node.lastElementChild.childElementCount)return;
 const ctx=visits82.get(node.closest('.futureMail'));
 if(ctx)node.lastElementChild.innerHTML=ctx.h.z?compare13(ctx.h):compare111(ctx);
},true);
