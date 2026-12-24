const kinds10=['正在找工作','打零工','在港口做物流','做机电检修','从事专业服务','在公共部门工作','做企业管理','自己做生意','靠股息和利息生活','在市政府当科员','在中学教书','在社区当民警','在酒吧驻唱','接单画画','靠打球谋生','成了知名歌手','成了知名画家','成了职业球星','在律师事务所实习','在律师事务所当律师','在医院接受住院医师培训','在医院当住院医师','在读医学研究生'];
function yearsOfCash10(k){
 const n=Math.floor(k.liquid*12/k.essential);
 if(n<1)return '手里的钱还不够一个月的基本开销。';
 const y=Math.floor(n/12),m=n%12;
 return '就算没了收入，手里的钱也够用'+(y?' '+y+' 年':'')+(m?' '+m+' 个月':'')+'。';
}
function mobility10(k){
 const band=i=>i<=20?0:i>81?2:1,from=band(k.from),to=band(k.to);
 if(from===to)return ['和父母当年一样，孩子也在后 20 名。','和父母当年一样，孩子的家底在同龄人中算中等。','和父母当年一样，孩子也在前 20 名。'][to];
 return '当年全家的家底排在'+['后 20 名','中间','前 20 名'][from]+'。如今，孩子在同龄人中'+['排在后 20 名。','排在中间。','进了前 20 名。'][to];
}
function youth10(o,r){
 const v=r.youth,kids=v.children;
 const rows=kids.map((k,i)=>{
  const t=k.degree?['','职校毕业','大学毕业','在海外读完大学'][k.degree]:k.school?['','职校没读完','大学没读完','出国后没读完学业'][k.school]:'没再升学';
  const cap=k.capCover?'这两年，光靠利息和股息就够付基本生活费了。':yearsOfCash10(k);
  const act=k.started?k.started+' 年开始做生意，'+(k.closed?(k.closed===k.started?'当年就关了门。':k.closed+' 年关了门。'):'如今这份生意估值 '+k.biz+' 万。'):'';
  const help=[k.fee?'家里出了 '+k.fee+' 万学费':'',k.grant?'拿到 '+k.grant+' 万助学补贴':'',k.gift?'父母给了 '+k.gift+' 万现金':''].filter(Boolean).join('，');
  const owned=k.shares?'港口公司分红时，孩子能按'+(k.shares<.01?'不到 0.01':'约 '+Math.round(k.shares*100)/100)+'% 的持股比例分到股息。':'';
  const estate=k.legacy?'2061 年继承了价值 '+k.legacy+' 万的财产。':'';
  const support=help?help+'。':k.school?'': '18 岁那年，孩子没再上学，父母也没给启动资金。';
  return '<h4>'+names6[i]+' · '+t+' · '+kinds10[k.role]+'</h4><p>'+mobility10(k)+act+cap+'</p>'+
   '<details><summary>看孩子从 18 岁到 24 岁的经历</summary><p>'+support+owned+estate+'</p>'+
   table6(['年份','去向','工作收入','利息和股息'],k.years.map(a=>[a.y,a.status,a.income,a.passive]))+'<p class="footnote">金额单位为万。自己做生意赚的钱计入工作收入。</p></details>';
 }).join('');
 const info=v.rebuy?'<p>'+v.rebuy.y+' 年，林家又买了房。首付 '+v.rebuy.down+' 万，另付 '+v.rebuy.fee+' 万手续费，手里还剩 '+v.rebuy.remaining+' 万。'+(v.reSold?'后来又卖了这套房。':'')+'</p>':'';
 return '<h3>孩子们今年 24 岁了</h3>'+info+table6(['净资产 · 万','父母','孩子','两代合计'],kids.map((k,i)=>[names6[i],k.parent,k.net,k.family]))+
 '<p class="footnote">父母按 2030 年的家庭净资产在 101 户中排名。孩子按 2061 年自己名下的净资产在 101 名同龄人中排名。已经赠给孩子或由孩子继承的财产，从父母名下扣除。</p>'+rows;
}
function numbers10(r,n){
 return '<h3>24 岁时，谁能进入前 20 名？</h3>'+table6(['孩子','后 20 名','中间 61 名','前 20 名'],names6.map((z,j)=>[z,...r.ranks[j].map(k=>pct82(k,n))]))+
 '<p class="footnote">按 101 个孩子各自的净资产排名，不算父母名下的财产。</p>'+
 table6(['到 2061 年','读完大学','创过业','靠利息和股息生活'],names6.map((z,j)=>[z,...r.cost10[j].map(k=>pct82(k,n))]))+
 '<p class="footnote">最后一列要求孩子连续两年光靠利息和股息就够付基本生活费。</p>'+
 (r.sold10?'<h3>林家卖了房，还能再买吗？</h3><p>一万次推演里，有 '+r.sold10+' 次林家卖了房。在这当中，'+pct82(r.bought10,r.sold10)+' 后来又买了房，'+pct82(r.keep10,r.sold10)+' 到 2061 年仍有房。</p>':'');
}

'use strict';
const sim82=createKernel82(),visits82=new WeakMap();
const pad82=n=>('0'+n).slice(-2),pct82=(n,d)=>d?(n*100/d).toFixed(2)+'%':'无样本';
const job82=['','夜校取证','培训后没考过','邻港固定工作','邻港打零工','本地固定工作','待业','本地打零工'];
const home82=['自住房','独立租住','借住'];
function children91(o,r){
 if(r.youth)return youth10(o,r);
 const last=r.hist.at(-1),years=r.hist.slice(-4);
 const experience=[
  o.active?'沈岚连任，孩子求职时有家里在市政厅积累的人脉。':'沈岚卸任后，家里还留着一些人脉。',
  (last.linBoard?'家里还得借住，求职也受牵连。':last.linOwner?'家里还有自住房。':r.lsale?'家里卖过房，如今租住。':'家里靠租房独立生活。')+(last.linStake>0?'林家还持有港企 '+last.linStake+'% 的股份。':''),
  last.zStake>50?'家里持有港企 '+last.zStake+'% 的股份，仍有控制权。':last.zStake>0?'家里持有港企 '+last.zStake+'% 的股份，无法独自决定公司事务。':'家里已经没有港企股份。'
 ];
 const bill=r.education.map((f,i)=>{
   if(!r.school[i])return '那年家里没凑够学费和生活费，孩子没能继续读书。';
   if(!f.fee)return '学费由补助全额承担。';
   const share=100*f.fee/f.available;
   return (f.assist+f.subsidy?'有补助，':'')+'家里付了 '+f.fee+' 万，占当时可动用资金的'+(share<1?'不到 1%':'约 '+Math.round(share)+'%')+'。';
 });
 return '<h3>2055 年，谁能继续读书？</h3><p>每个孩子都有一次继续升学或学技术的机会，学费是 4 万。</p>'+
 names6.map((n,i)=>'<p><b>'+n+'</b>　'+bill[i]+experience[i]+'</p>').join('')+
 '<h3>走上工作岗位后</h3>'+table6(['家庭',...years.map(v=>v.y)],names6.map((n,i)=>[n,...years.map(v=>v.childYear[i]?'稳定':'不稳')]))+
 '<p class="footnote">“不稳”包括短工和没找到稳定岗位。这里没有记录具体职业、是否换过行业或继承了股份。</p>';
}
function echo82(o,r,h13){
 const last=r.hist.at(-1),first=test=>r.hist.find(test)?.y;
 const year=o.lin9?.discharged||first(d=>d.linWrite>0),lease=first(d=>d.y>r.lyear&&d.linBack);
 const shortage=r.lb?(r.lyear+' 年，'+(last.linDefault===(o.lin9?.firstSale||first(d=>d.sale))?'房子卖了，还是没能还清欠款。':'银行不肯再借钱给我们，家里只好申请破产。')+
  (year?year+' 年，剩下的债免了。':last.linOwed?'到今天，还有 '+last.linOwed+' 万没还完。':'后来总算还清了。')):r.lsale?'为还清债，家里还是把房子卖了。':'这些年，我们家还算过得去，没到要申请破产的地步。';
 const home=last.linBoard?'现在还借住在别人家。':last.linOwner?(r.youth?.rebuy?'后来攒够首付，又买回了一套房。':'我们还住在自己买的房子里。'):'我们现在租房住。';
 const work=linWork10(last.station);
 const owner=r.zb?r.zyear+' 年，周家申请了个人破产。'+(r.zr?'他们后来也缓过来了。':last.zOwed?'如今还有欠款。':''):(r.firm?'港口公司还不上债，后来做了重整。':'')+(last.zStake>50?'开股东会，周家还是能自己拍板。':last.zStake?'周家还持有股份，大事得找人商量。':'周家已经没有港口公司的股份了。');
 const rare=[[r.major,'林家成了港口公司的大股东','林家持有港企 '+last.linStake+'% 的股份，股份价值至少一百万。'],[r.joint,o.v111?'二十年后，三家又坐到了一起':'二十年后，三方再次达标',o.v111?'北汐保住了货运和岗位，市财政有结余或收支平衡。林家有房，两家都连续三年收支稳定。周家仍控股，公司也留够了周转金。':'按原版规则，2041 年三方共赢，2061 年北汐和三家的经济状况也都达标。'],[r.zb&&r.zrestart,'重新开张','周家破产后重新创业。如今，他们在新公司的股份至少值一百万。']].filter(v=>v[0]);
 return '<div class="kicker7">北汐 · 2061 年冬 · '+(h13?edition13(h13.version):o.v111?'11.1':o.code?.startsWith('BX11-')?'第十一版':'旧局')+'推演</div><h2 tabindex="-1">'+(r.major?'工牌旁的股东证':r.lr?'家里又有了余钱':last.linBoard?'这封信借了别人的地址':r.lb?'二十年前那笔旧账':'港边的灯还亮着')+'</h2>'+(r.youth?'':art7(last.linBoard?3:last.linSecure?4:11))+
 '<div class="letter82"><p>给二十年前的你，</p><p>'+shortage+home+work+'</p><p>'+(lease?lease+' 年，我们第一次连着三年靠自己的收入过日子，手里也留了应急钱。'+(!r.lr?'后来又遇到了难关。':''):'')+owner+'</p><p>你还记得那年在投票站排队的邻居吗？'+(r.district.ever?(o.bank9?'从 2030 年算起，这条街的 98 户人家里有 ':'这条街的 98 户人家里，这二十年有 ')+r.district.ever+' 户办过破产。':'这条街的 98 户街坊都躲过了破产。')+'</p><p class="sign6">林川</p></div>'+
 lastLetter9(o,r)+rare.map(([,a,b])=>'<div class="seal82"><small>✦　特别结局　✦</small><h2>'+a+'</h2><p>'+b+'</p></div>').join('')+
 (r.youth?(h13?letter13(h13):review111(o,r))+descendants11(o,r):'')+table6([r.youth?'两代合计 · 万':'净资产 · 万','2041','2061'],names6.map((n,i)=>[n,[o.s0,o.open,o.zhou0][i],r.youth?r.youth.children[i].family:[r.shen,r.linValue,r.zValue][i]]))+
 (r.youth?'<details><summary>原局 · 三个孩子的求学和工作经历</summary>'+children91(o,r)+'</details><details><summary>城市账本</summary>':'<details><summary>孩子们的近况和城市账本</summary>'+children91(o,r))+
 table6(['北汐市','2041','2061'],[['岗位',o.jobs,last.jobs],['房价 · 万',o.home,last.home],['市财政余额 · 万',o.fund,last.fund],['港企现金 · 万',o.bank,last.firmCash]])+
 '<p class="footnote">'+(o.bank9?'2041 年还没还清的债会带到下一年。':'2042 年起')+'还不上债时，家庭可能被迫卖房。破产后欠款停止计息，第五年免除剩余债务。租房补贴最多领五年。'+(!o.citizens?'旧档保留原有选举，街坊在尾声补建。':'')+'</p></details>'+
 '<div class="gate6" tabindex="-1"><button data-unseal82 class="primary stretch">读完了，看看邻居们后来怎么样了</button></div>'+
 '<div class="letterEnd82"><button class="link" data-fold6>把信收好</button><button type="button" class="link" data-copy>复制本局复盘码</button><small role="status"></small><code>'+o.code+'</code></div>';
}
function getCase82(ctx){
 const house=ctx.y.district.homes[ctx.id-1],old=ctx.o.citizens?.[ctx.id-1],years=house.years;
 const index=ctx.id-1,votes=ctx.h.s.votes;
 const last=years.at(-1),events=[];
 const add=(y,msg)=>{if(y)events.push([y,msg])};
 const mark=(pred,msg)=>{let d=years.find(pred);if(d)add(d.y,typeof msg==='function'?msg(d):msg)};
 if(old){
  if(old.contact)add(2033,old.contact===2?'拿到带薪实训名额':'在社区找到一份临时工作');
  if(old.study)add(old.study,'拿到技术证');
  if(old.f){
    const orig=ctx.h.log[9].s.ward[index];
    if(old.priorOwner)add(2030,'开局已有按揭住房');
    if(old.f.firstSale&&old.f.firstSale<2042)add(old.f.firstSale,'曾被迫卖房');
    if(old.f.discharged)add(old.f.discharged,'旧债获免');
    if(!old.priorOwner)add(2037,orig.renting?'继续租住或借住':orig.bridge?'借钱付首付':'用积蓄买房');
  }else add(2037,old.renting?'签长租约':old.bridge?'借钱付首付':'用积蓄买房');
 }
 add(last.first,'办理个人破产');
 mark(d=>d.sale,'房子被迫出售');
 mark(d=>d.refi,'和银行谈妥延长还款期');
 mark(d=>d.write===d.y,'余债获免');
 mark(d=>d.restore,'再次独立租住');
 mark(d=>d.action===1,'夜校拿证');
 mark(d=>d.action===3||d.action===4,'第一次到邻港上班');
 mark(d=>d.back,'破产后首次恢复正常生活');
 const cert=years.find(d=>[1,2].includes(d.action));
 const result=last.first?(last.back?'破产后恢复正常生活':last.claim?'仍在还债':'破产后生活仍不稳定'):'没有破产过';
 const story=old?(old.contact===2&&old.study>=2034&&old.study<=2036?'当年演讲里承诺的带薪名额，落到了这户人家。后来，他们拿着新证去找工作。':old.contact===1?'市长兑现了承诺。这家人靠社区的工作，领了两年固定工资。':old.study?'他们把技术证收在抽屉里。每逢招工，总要再翻出来一次。':old.loss>1?'选举前那几年，这家人的工作时有时无。':old.bridge?'拿到房门钥匙时，他们还欠着一笔首付借款。':''):'';
 const record=old?votes.map((v,t)=>{
  const row=v.rolls[index];return '<li><time>'+(2033+t*4)+'</time><span><b>'+(row.prev!==null&&row.prev!==row.choice?'改投':'投给')+parties[row.choice]+'</b> · '+row.why+(row.close&&row.why!=='临场改变了主意'?'，尽管对另一党的主张也有好感':'')+'。</span></li>';
 }).join(''):'';
 const now=years[ctx.year-2042],id=ctx.id;
 const detail=old?'<ul class="chron82">'+record+'</ul>':'<p class="footnote">这份旧档只有汇总票数，未记录个人选票。</p>';
 return '<div class="identity82"><small>'+Ward82.classes[house.g]+'　/　'+Ward82.sectors[house.sector]+'　/　'+house.style+'</small><h3>'+pad82(id)+' 号　'+result+'</h3></div>'+(story?'<p class="note7">'+story+'</p>':'')+
 '<div class="step82"><button class="plain" data-prev82 aria-label="上一户">←</button><label>街坊<select data-select82>'+ctx.y.district.homes.map((v,i)=>'<option value="'+(i+1)+'" '+(i===index?'selected':'')+'>'+pad82(i+1)+' 号 · '+Ward82.sectors[v.sector]+'</option>').join('')+'</select></label><button class="plain" data-next82 aria-label="下一户">→</button></div>'+
 '<div class="balance82"><label>年末账本　<b data-when82>'+ctx.year+'</b><input type="range" min="2042" max="2061" value="'+ctx.year+'" step="1" data-range82></label><div data-line82 aria-live="polite">'+year82(now)+'</div></div>'+
 '<h4>这些年</h4>'+(events.length?'<ul class="chron82">'+events.sort((a,b)=>a[0]-b[0]).map(([a,b])=>'<li><time>'+a+'</time><span>'+b+'</span></li>').join('')+'</ul>':'<p>一直'+home82[last.housing]+'，在本地谋生。</p>')+
 '<h4>三次选举</h4>'+detail+
 (cert?'<div class="school82"><b>'+cert.y+' 年 · 如果没去夜校？</b><p>当时'+(cert.tuition?'要自付 '+cert.tuition+' 万学费':'有免学费名额')+'，还得少上一年班。'+(cert.exam?'这一回考过了。':'这次没考过。')+'</p><button class="plain stretch" data-replay82="'+cert.y+'">放弃这一年的名额</button><div class="branch82" aria-live="polite"></div></div>':'');
}
function year82(d){
 return '<b>净资产 '+d.net+' 万</b><br>'+job82[d.action]+' · '+home82[d.housing]+(d.claim?' · 余债 '+d.claim+' 万':'')+(d.aid?' · 租补 '+d.aid+' 万':'')+(d.bill?' · 额外开支 '+d.bill+' 万':'');
}
function showCase82(ctx){
 if(ctx.run?.el.classList.contains('paired82'))stop82(ctx);
 const el=ctx.box.querySelector('.case82');el.innerHTML=getCase82(ctx);
 const change=id=>{ctx.id=id;showCase82(ctx)};
 el.querySelector('[data-prev82]').onclick=()=>change((ctx.id+96)%98+1);
 el.querySelector('[data-next82]').onclick=()=>change(ctx.id%98+1);
 el.querySelector('[data-select82]').onchange=e=>change(+e.target.value);
 el.querySelector('[data-range82]').oninput=e=>{
  ctx.year=+e.target.value;
  el.querySelector('[data-when82]').textContent=ctx.year;
  el.querySelector('[data-line82]').innerHTML=year82(ctx.y.district.homes[ctx.id-1].years[ctx.year-2042]);
 };
}
function openBook82(ctx){
 const box=ctx.box,gate=box.querySelector('.gate6'),houses=ctx.y.district.homes;
 const swap=ctx.h.s.votes[1].rolls?.find(v=>v.choice!==v.prev&&houses[v.id-1].years.some(d=>d.first))||ctx.h.s.votes[1].rolls?.find(v=>v.choice!==v.prev);
 const student=houses.find(h=>h.years.some(d=>d.action===1)&&h.years.at(-1).first)||houses.find(h=>h.years.some(d=>d.action===1));
 const other=houses.find(h=>h.years.at(-1).first&&!h.years.at(-1).back&&h.id!==student?.id&&h.id!==swap?.id);
 const marked=ctx.o.citizens?[swap?.id,student?.id,other?.id,1,25,55]:[student?.id,other?.id,1,25,55];
 const bookmarks=Array.from(new Set(marked.filter(Boolean))).slice(0,3);
 ctx.id=bookmarks[0];ctx.year=2061;
 gate.innerHTML='<div class="kicker7">隐藏档案　/　九十八户人家</div><h2>北汐街坊录</h2><div class="tabs82'+(ctx.o.bank9?' with9':'')+'"><button data-open82="people" aria-pressed="true">翻看街坊</button><button data-open82="mc" aria-pressed="false">一万种未来</button>'+(ctx.o.bank9?'<button data-open82="bank" aria-pressed="false">银行档案</button>':'')+'</div>'+
 '<section data-pane82="people"><div class="bookmarks82">'+bookmarks.map(id=>'<button class="link" data-mark82="'+id+'">'+pad82(id)+' 号 · '+(id===student?.id||id===44&&!ctx.o.citizens?'夜校':id===swap?.id?'改投':Ward82.sectors[houses[id-1].sector])+'</button>').join('')+'</div><div class="case82"></div></section>'+
 '<section data-pane82="mc" hidden><p>保留这局 2041 年的结果，模拟 10,000 次往后的二十年。每次技术进步的快慢、订单多少和各家的经历都会不同。</p><div class="study82"><button class="primary stretch" data-calc82>推演 10,000 次</button></div></section>';
 if(ctx.o.bank9){
   const sold=ctx.o.lin9?.firstSale||ctx.y.hist.find(z=>z.sale)?.y;
   gate.querySelector('.tabs82').insertAdjacentHTML('beforebegin',
    '<button type="button" class="reel9" aria-haspopup="dialog" data-map82>在地图上回看这座城的 32 年</button>'+
    (sold?'<button type="button" class="reel9" aria-haspopup="dialog" data-map82="'+sold+'">回到 '+sold+' 年 · 林家卖房那一年</button>':'')+
    '<div class="mapError82" role="status"></div>');
   const rows=ctx.o.town9.concat(ctx.y.hist.map(d=>d.town));
   gate.insertAdjacentHTML('beforeend','<section data-pane82="bank" hidden>'+bankTimeline9(rows)+'</section>');
   gate.querySelector('[data-bankyear9]').onchange=e=>gate.querySelector('[data-audit9]').innerHTML=bankSheet9(rows.find(k=>k.year===+e.target.value));
 }
 showCase82(ctx);
}
function consider82(ctx,year){
 if(ctx.run?.el.classList.contains('paired82'))stop82(ctx);
 const o=ctx.o,id=ctx.id,first=ctx.y.district.homes[id-1].years.at(-1);
 const replay={year,id,future:o.tail,accept:false};
 const alt=ctx.h.z?ctx.h.settle(o.tail,true,{replay}).r.district.homes[id-1].years.at(-1):sim82(o,'E',o.tail,{replay,detail:true}).district.homes[id-1].years.at(-1);
 const text=q=>q.stable?'生活稳定':home82[q.housing];
 const host=ctx.box.querySelector('.branch82');
 host.innerHTML=table6(['2061 年','去夜校','放弃名额'],[['净资产 · 万',first.net,alt.net],['生活',text(first),text(alt)]])+'<p class="footnote">只改这一次报名。以后的机会和市场冲击仍按原来的随机数抽取。</p><button class="primary stretch" data-pairs82="'+year+'">把两条路各走 1,000 遍</button><div class="paired82"></div>';
}
function loop82(sim,o,id,year,send){
 const n=id?1000:10000;
 const sums={v111:!!o.v111,sold10:0,bought10:0,keep10:0,ranks:Array.from({length:3},()=>[0,0,0]),cost10:Array.from({length:3},()=>[0,0,0]),edu91:[0,0,0],work91:[0,0,0],owned:!!o.lin9?.owner,forced91:0,saleStable91:0,v9:!!o.bank9,municipal:0,restored:0,bankFail:0,receivership:0,lb:0,lr:0,zb:0,zr:0,major:0,drop:0,joint:0,late:0,ever:0,adult:0,firm:0,yes:0,no:0,ay:0,an:0};
 let j=0;
 return function tick(){
  const upper=Math.min(n,j+(id?7:32));
  for(;j<upper;j++){
   if(id){
    for(const accept of [true,false]){
     const f=sim(o,'E',o.tail,{detail:true,replay:{id,year,accept,future:900000+j}}).district.homes[id-1].years.at(-1);
     sums[accept?'yes':'no']+=+f.stable;sums[accept?'ay':'an']+=f.net;
    }
   }else{
    const r=sim(o,'E',500000+j);
    for(let i=0;i<3;i++){sums.edu91[i]+=+r.school[i];sums.work91[i]+=+r.child[i]}
    if(r.youth){
     const u=r.youth;
     sums.sold10+=r.lsale;sums.bought10+=+!!u.rebuy;sums.keep10+=+(!!u.rebuy&&u.owned);
     for(const k of u.children){
      sums.ranks[k.j][k.to<=20?0:k.to<=81?1:2]++;
      const vals=sums.cost10[k.j];vals[0]+=+(k.degree>=2);vals[1]+=+!!k.started;vals[2]+=k.capCover;
     }
    }
    if(sums.owned&&r.lsale){sums.forced91++;sums.saleStable91+=r.lin3}
    for(const k of ['lb','lr','zb','zr','major','drop','joint','late','firm'])sums[k]+=r[k];
    if(o.bank9)for(const k of ['municipal','restored','bankFail','receivership'])sums[k]+=r[k];
    sums.ever+=r.district.ever;sums.adult+=r.district.adult;
   }
  }
  send({n,j,sums});return j<n;
 };
}
function report82(id,r,n){
 if(id)return '<h4>去不去夜校，后来差多少？</h4>'+table6(['2061 年','去夜校','放弃名额'],[['平均净资产 · 万',(r.ay/n).toFixed(2),(r.an/n).toFixed(2)],['生活稳定',pct82(r.yes,n),pct82(r.no,n)]])+'<p class="footnote">以同一户的 '+n+' 对未来为分母。两边都能再申请，考试可能失利。</p>';
 return '<h3>同一个起点，10,000 种未来</h3>'+table6([r.v9?'2030 至 2061':'20 年内','林家','周家'],[['曾破产',pct82(r.lb,n),pct82(r.zb,n)],['破产后恢复正常生活',pct82(r.lr,r.lb),pct82(r.zr,r.zb)]])+
 '<p class="footnote">第二行只看曾破产的家庭。恢复正常生活指连续三年收支够用，不用借住或领租房补贴，也没有透支和重组欠款。最后一年还得有稳定工作和至少 3 万存款。</p>'+
 (r.v9?numbers10(r,n):r.owned?'<p>2041 年林家有自住房。到 2061 年，'+pct82(n-r.forced91,n)+' 保住了房子。'+(r.forced91?'在被迫卖房的 '+r.forced91+' 次推演里，'+pct82(r.saleStable91,r.forced91)+' 最后连续三年收支稳定、能独立居住，年末有稳定工作和应急钱。':'')+'</p>':'')+
 (r.v9?'':table6(['下一代','2055 继续读书','2061 工作稳定'],names6.map((family,i)=>[family,pct82(r.edu91[i],n),pct82(r.work91[i],n)])))+
 table6(['其他结局','占全部推演'],[['林家成为港企大股东',pct82(r.major,n)],['周家失去企业，家产不足一套房',pct82(r.drop,n)],['港企重整',pct82(r.firm,n)],[r.v111?'三方两次达标 · 11.1':'两次都实现三方共赢',pct82(r.joint,n)],['2061 年三方都达标',pct82(r.late,n)]])+
 (r.v9?table6(['市府与银行','占比'],[['市债曾违约',pct82(r.municipal,n)],['违约后恢复预算决定权¹',pct82(r.restored,r.municipal)],['2061 年仍在托管',pct82(r.receivership,n)],['银行曾破产',pct82(r.bankFail,n)]])+'<p class="footnote">¹ 只看违约过的城市。已发生的破产计入每次推演，只重抽 2042 年起的经历。</p>':'')+
 '<p>另外 98 户居民中，平均有 '+(r.ever/n).toFixed(1)+' 户居民申请过破产。其中 '+pct82(r.adult,r.ever)+' 到 2061 年已恢复正常生活。</p><p class="footnote">推演沿用停息、五年免责与住房救助。游戏里的样本频率不代表现实概率。</p>';
}
function stop82(ctx){
 const z=ctx?.run;if(!z)return;
 ctx.run=null;z.worker?.terminate();clearTimeout(z.timer);z.el.innerHTML=z.restore;
}
function start82(ctx,id,year){
 if(ctx.h.z)return start13(ctx,id,year);
 stop82(ctx);
 const el=ctx.box.querySelector(id?'.paired82':'.study82');
 const restore=el.innerHTML;
 el.innerHTML='<div class="busy82"><progress max="100" value="0"></progress><span>0%</span><button class="link" data-cancel82>停止</button></div>';
 const job={el,restore},obj=ctx.o;ctx.run=job;
 const update=({n,j,sums})=>{
  if(ctx.run!==job)return;
  if(!el.isConnected||ctx.box.closest('dialog:not([open])')){stop82(ctx);return}
  if(j===n){job.worker?.terminate();ctx.run=null;el.innerHTML=report82(id,sums,n);return}
  el.querySelector('progress').value=100*j/n;el.querySelector('span').textContent=Math.floor(j*100/n)+'%';
 };
 function fallback(){
  if(ctx.run!==job||job.local)return;
  job.local=true;job.worker?.terminate();
  const loop=loop82(sim82,obj,id,year,update);
  function frame(){if(ctx.run!==job)return;try{if(loop())job.timer=setTimeout(frame,6)}catch(e){stop82(ctx);el.insertAdjacentHTML('beforeend','<p>这次推演中断了，请重新试一次。</p>')}}
  frame();
 }
 try{
  const src=makeYouthCode10.toString()+'\nconst makeGeneration10=makeYouthCode10();\n'+createBank9.toString()+'\n'+createKernel82.toString()+'\n'+loop82.toString()+'\nself.onmessage=e=>{const [o,id,year]=e.data;const tick=loop82(createKernel82(),o,id,year,r=>postMessage(r));while(tick()){} };';
  const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
  try{job.worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  job.worker.onmessage=e=>update(e.data);job.worker.onerror=e=>{e.preventDefault();fallback()};job.worker.postMessage([obj,id,year]);
 }catch{fallback()}
}
function streetClick82(box,b){
 const cover=box.querySelector('[data-mail6]'),paper=box.querySelector('.letter5');
 let ctx=visits82.get(box);
 if(b===cover||b.hasAttribute('data-fold6')){
  if(!ctx){
   const h=replayCode(cover.dataset.mail6),o=h.z?{...h.z.o,s0:h.z.p.rows[0].after,open:h.z.row.l41,zhou0:h.z.row.z41}:Ward82.pack(h);
   if(!h.z)o.zhou0=prosperity4(h).rows[2].after;
   const y=h.z?{...h.z.r,joint:0}:sim82(o,'E',o.tail,{detail:true});ctx={h,o,y,box};
   visits82.set(box,ctx);paper.innerHTML=echo82(o,y,h.z?h:null);
   if(hasRead6('82-'+h.code))openBook82(ctx);
  }
  const open=paper.hidden;paper.hidden=!open;cover.setAttribute('aria-expanded',String(open));
  cover.querySelector('.openLabel').textContent=open?'把信收好':'拆开这封信';
  if(!open){stop82(ctx);focus6(cover)}else focus6(paper.querySelector('h2'));
  return;
 }
 if(!ctx)return;
 const d=b.dataset;
 if(b.hasAttribute('data-unseal82')){
  const code='82-'+ctx.h.code;readLetters6.add(code);try{localStorage.setItem(seenKey6(code),'1')}catch{}
  openBook82(ctx);focus6(box.querySelector('.gate6'));
 }
 if(b.hasAttribute('data-map82')){
  const year=Number(d.map82),notice=box.querySelector('.mapError82');
  notice.textContent='';
  try{CityLens91.review(ctx.h,ctx.y,year)}
  catch(err){
   const link=document.createElement('a');
   link.href='map.html'+(year?'?year='+year+'&area=home':'')+'#'+ctx.h.code;
   link.textContent='单独打开本局地图';
   notice.append('这里没能显示地图。',link);
  }
  return;
 }
 if(d.open82){
  box.querySelectorAll('[data-pane82]').forEach(p=>p.hidden=p.dataset.pane82!==d.open82);
  box.querySelectorAll('[data-open82]').forEach(p=>p.setAttribute('aria-pressed',String(p===b)));
 }
 if(d.mark82){ctx.id=+d.mark82;showCase82(ctx)}
 if(d.replay82)consider82(ctx,+d.replay82);
 if(d.pairs82)start82(ctx,ctx.id,+d.pairs82);
 if(b.hasAttribute('data-calc82'))start82(ctx,0,0);
 if(b.hasAttribute('data-cancel82'))stop82(ctx);
}
