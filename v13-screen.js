function history13(h){
 const special={staff:'员工持股',reserve:'公共基金',law:'分配法',prep:'课后去处',education:'教育金',family:'股权安排',mandate:'长期打算',hearing:'听证会'};
 return h.choices.filter(c=>special[c.mode]).map(c=>'<div class="item13"><b>'+(c.year-(['mandate','hearing'].includes(c.mode)?1:0))+'</b><span>'+special[c.mode]+' · '+c.label+'</span></div>').join('')
}
function book13(h){
 const t=h.term,g=h.goals[t],B=h.B,x=h.s,done=h.mode==='end';
 const target=g===undefined||(!t&&g===1)?'':('<div class="note7"><b>'+BX13.goalNames(h.version)[t][g]+'</b><p>'+criteria13(t,g,h.version)+'</p></div>');
 const debt=x.lin?.owner?'剩余房贷 '+fmt11(x.lin.principal)+' 万，按当前利率每年约还 '+fmt11(x.lin.cost)+' 万。':'';
 const liquid=['市财政还有 '+fmt11(x.fund)+' 万，公共投资基金净值 '+fmt11(B.capital)+' 万。','教育金 '+B.college+' 万。'+debt+(x.loan?'另有周转款 '+fmt11(x.loan)+' 万。':''),'周家在港外有 '+fmt11(B.outside)+' 万投资。员工持股 '+fmt11(B.employees)+'%。港企借款本息 '+x.debt+' 万。'];
 const years=h.log.filter(a=>!a.v);
 pop('城市档案 · '+(done?'十二年':titles13[t]),target+(h.goals[0]===1?(t?'<details><summary>市长的经济目标</summary>':'')+growthPanel14(h,false,!done)+(t?'</details>':''):'')+status7(t,x,x.track.length).replace(' data-book7',' disabled')+'<p>'+(done?liquid.join(''):liquid[t])+'</p><p>收益分配法　'+lawName13(h)+'</p>'+
 record9(x,h.log)+'<details><summary>市财政、港企和货运</summary>'+table6(['年份','财政','企业税','货运','房价'],years.map(l=>[l.year,fmt11(l.s.fund),l.s.eco.tax,l.s.eco.cargo,l.s.eco.home]))+'<small>金额为万，货运为万吨。选举年的数据取投票前。</small></details>'+
 '<h3>政策和合同</h3>'+history13(h)+'<h3>历年决定</h3>'+(ledgerLines7(h.log,t,done,lawName13(h))||'还没有做过决定。'),true)
}
function help13(){
 pop('一人一票 · '+edition13(activeRules91),'<h2>一座城，三种人生</h2><p>2030 年当市长，2034 年成为码头工人林川，2038 年接手周家的港口。每次换位都可以另选一个人生目标。点一下看要求，再按一次确认。换了身份，先前签的合同和通过的政策仍然有效。</p><p>投票前可以看各家在意的事。市长只能改竞选承诺，林川和周砚各投一票。工会签了集体合同，选举时也会表态。</p>'+(activeRules91===16?'<details><summary>员工持股和林家的股份有什么区别？</summary><p>员工持股会替工友持股，达到 4% 就有董事席位。周家可以直接让股，也可以约定用利润帮员工买股。港口公司增发新股时，原股东的持股比例会下降。</p><p>林家另开公司，融资时会把部分股份给投资人。如果公司被港口收购，林家只按自己的份额换股。到 2061 年，换来的股份仍占港企至少 '+BX13.core.MAJOR_SHARE16+'%、价值至少 100 万元，才能达成大股东结局。员工集体持有的股份不算在内。</p></details>':'')+'<h3>怎样算共赢？</h3><p>2041 年先看进展。读完二十年后的信，再看三人的目标能否同时达成。城市还要有至少 1,000 个岗位，货运超过 88 万吨，财政不欠债，能自主编预算。</p><p>想知道差在哪里，点一下屏幕上的人生目标或“城市档案”。点地图可以放大，右上角可以换成白天或夜晚。</p><details><summary>为什么运力够了，货运量还不够？</summary><p>年运力是码头每年最多能装卸的货量。船东在 2033 年要求 124 万吨，2040 年要求 165 万吨。通过验收能拿到航线合同，但实际运多少货还得看订单、消费和邻港竞争。消费指数以 2030 年初为 100。</p></details><details><summary>全城贫富差距怎么算？</summary><p>'+distributionText13+'</p></details><details><summary>分红、房贷和教育金</summary><p>企业有利润才分红。市政府持股，股息可以补财政和办学。居民信托会投资和分配收益，个人股可以卖。员工持股会给工友分红，但不能当成自家能卖的钱。</p><p>林家首次按揭按 30 年还本付息，每十年调整一次利率。收入断了，可能得卖房、重组债务。教育金单独存到 2055 年，不能用来还贷。</p></details><p class="footnote">北汐为虚构城市。游戏自动保存在本机浏览器，换设备请保留复盘码。模拟概率只适用于游戏。</p>')
}
const distributionText13='把沈家、林家、周家和 98 户街坊放在一起，每次都按当年的家庭净资产重新排。房产扣除剩余房贷。林家和周家持有的股权、周家在港外的投资都算在内。计算占比和户均时，负数按零计。2061 年把父母和孩子的财富合并，赠与和继承只算一次。';
function inequality13(a,late){
 const cols=['2030','2041',...(late?['2061']:[])],row=(name,field,f)=>[name,...['0','41','61'].slice(0,cols.length).map(s=>f(a[field+s]))];
 return '<details class="gap7"><summary>全城 101 户 · 贫富差距</summary>'+table6(['财富最少的 40 户',...cols],[row('财富占比','asset',v=>(v*100).toFixed(2)+'%'),row('户均 · 万','poor',fmt11)])+'<p>'+distributionText13+'</p></details>'
}
function business15(h){
 const e=h.z.r.end12,b=h.z.B,at=e.launch+' 年，林川和工友创办了公司。';
 const early=e.shopClosed?e.shopClosed+' 年，维修店停业。':'';
 const sh=fmt11(Math.abs(b.shopNet));
 let line='';
 switch(e.ventureState){
  case 'none': return '<p>林川没有入股维修合作社，后来也没有创办公司。</p>';
  case 'shop': line='林川和工友一直经营维修店，没有另开公司。到 2061 年，店里累计'+(b.shopNet<0?'亏了 ':'净赚 ')+sh+' 万元。';break;
  case 'closed': line=early+'此后林川没有另开公司。';break;
  case 'failed': line=at+(e.launch===e.linClosed?'公司当年就倒闭了。':e.linClosed+' 年，公司倒闭了。');break;
  case 'sold':
    line=at+e.linSold+' 年，林家为还债'+(h.version>=15?'卖掉了所持的全部股份。这些股份当时值 '+fmt11(e.linSaleBook)+' 万元，急售拿到 ':'变卖了公司的资产，收回 ')+fmt11(e.linProceeds)+' 万元。';break;
  case 'operating':
    line=at+'截至 2061 年，公司仍在经营，估值 '+fmt11(e.venture)+' 万元。'+(h.version>=15?'林家持有 '+fmt11(e.linPct)+'% 的股份。':'');break;
  case 'merged': case 'exited':
    line=at+e.merged+' 年，港口公司'+(h.version>=15?'用价值 '+fmt11(e.swapPrice)+' 万元的股份收购了这家公司。林家换到港企 '+fmt11(e.swapStake)+'% 的股份，没拿现金。':'收购了这家公司。')+
      (e.shareSale?e.shareSale+' 年，林家为还债卖掉了所得股份'+(h.version>=15?'，拿到 '+fmt11(e.linProceeds)+' 万元。':'。'):e.shareWipe?e.shareWipe+' 年，港企重整，股份归零。':h.version>=15?'':('林家仍持有港企 '+fmt11(e.liShare)+'% 的股份。'));break;
 }
 let assets='';
 if(h.version>=15&&(e.ventureState==='operating'||e.ventureState==='merged')){
   const row=(name,value)=>'<div><dt>'+name+'</dt><dd>'+fmt11(value)+' 万</dd></div>';
   assets='<dl class="stock15">'+row(e.merged?'换到的港企股份现值':'林家股权现值',e.linStock)+
     row('急售预计到手',e.linExit)+row('林家手头现金',h.z.r.linCash)+'</dl>'+
     '<p class="note15">股权按现值计入两代净资产。急售时按现值的 '+(e.merged?e.portRecovery:e.privateRecovery)+'% 变现，卖出后才有这笔现金。</p>';
 }
 if(h.version===16&&e.launch){
   const detail=e.rounds?'公司先后融资 '+e.rounds+' 轮，拿到 '+fmt11(e.raised)+' 万元。林家在创业公司的持股从 40% 降至 '+fmt11(e.linPct)+'%。这些钱归公司，林家不能拿来还房贷。':'公司没有引入外部投资，林家在创业公司的持股一直是 40%。';
   assets+='<details class="business15"><summary>公司怎么长大，林家分到多少？</summary><p>'+detail+'</p><p>订单有限，邻港也在争客户。公司规模越大，靠本地订单继续扩张就越难。'+(e.merged?'收购时，工友和投资人也会拿到港企股份。林家只按自己的持股比例换股。':'')+'</p>'+
    table6(['年份','公司估值 · 万','林家持股'],h.z.r.hist.filter(row=>row.y>=e.launch&&row.y<=(e.merged||e.linSold||e.linClosed||2061)).map(row=>[row.y,row.y===e.merged?'换股收购':row.y===e.linSold?'卖出股份':row.y===e.linClosed?'倒闭':fmt11(row.company),row.y===e.linSold||row.y===e.linClosed?'—':fmt11(100*row.founder)+'%']))+'</details>';
  }
 return '<p class="history15">'+(e.launch?early:'')+line+'</p>'+assets
}
// All pass/fail states, values and cutoffs come from the same model receipt.
function receipt15(h,t,g,late){
 const year=late?2061:2041,checks=h.z.receipt[+late][4*t+g],a=h.z.row;
 const failed=checks.filter(q=>!q.pass),pass=!failed.length;
 const binary={
  election:['2033 年大选','港湾党胜选','新航党胜选','港湾党胜选','沈岚在 2033 年没有赢得连任。'],
  budget:['市财政','自主编预算','预算受限','自主编预算','市政府还不能自己决定预算。'],
  board:['居住','独立居住','借住','不借住','林家还在借住。'],
  home:['住房','自住房',h.s.lin.board&&!late||late&&h.z.r.end12.linBoard?'借住':'租房','有自住房','林家没有自住房。'],
  work:['年底工作','稳定','不稳定','稳定','年底没有稳定工作。'],
  coop:['维修合作社','已入股','未入股','入股','林川当年没有入股维修合作社。'],
  closed:['维修店','仍营业','已停业','仍营业并达标',h.z.r.end12.shopClosed+' 年，维修店停业。此后林川没有另开公司。'],
  sold:['创业公司','仍在经营',h.version>=15?'已卖股':'已变卖','估值至少 12 万',h.z.r.end12.linSold+' 年，林家为还债'+(h.version>=15?'卖掉了手里全部的创业公司股份。':'变卖了创业公司的资产。')],
  failed:['创业公司','仍在经营','已倒闭','估值至少 12 万',h.z.r.end12.launch+' 年创办的公司'+(h.z.r.end12.launch===h.z.r.end12.linClosed?'当年就倒闭了。':'在 '+h.z.r.end12.linClosed+' 年倒闭了。')],
  solvent:['港口公司','未重整','经历重整','未重整','港口公司经历过重整。'],
  default:['个人破产','没有','办过','没有','周家办过个人破产。']
 };
 const specs={
  cargo:['年货运量',' 万吨'],jobs:['本港岗位',' 个'],spend:['消费指数',' 点'],portion:['财富占比变化',' 个百分点'],average:['户均净资产',' 万'],public:['公共净资产',' 万'],
  reserve:['应急钱',' 万'],claim:['重组欠款',' 万'],bridge:['周转借款',' 万'],steady:[late?'近 20 年稳定工作':'近 4 年稳定工作',' 年'],independent:['连续自立',' 年'],
  education:['现金和教育金',' 万'],joint:['两代净资产',' 万'],wealth:['家庭净资产',' 万'],merger:['收购后持股','%'],venture:['公司估值',' 万'],shop:['维修店累计净赚',' 万'],
  control:['周家持股','%'],bank:['港企现金',' 万'],loan:['港企借款',' 万'],value:['企业估值',' 万'],shares:['周家股份市值',' 万'],passive:['每年可提取',' 万'],employees:['员工持股','%'],wage:['工人家庭年收入',' 万'],profit:['近 5 年盈利',' 年']
 };
 function line(q){
  const {key:k,pass:ok,now:v,need:n}=q;
  if(binary[k]){const [key,yes,no,goal,msg]=binary[k];return [key,ok?yes:no,goal,msg]}
  if(k==='degree')return ['子女学历',v?['','职校毕业','大学毕业','海外大学毕业'][v]:n?'未毕业':'未升学','大学毕业','孩子没拿到大学文凭。'];
  const [name,unit]=specs[k],repay=['claim','bridge','loan'].includes(k),strict=['control','average','merger'].includes(k);
  const number=z=>Math.abs(z)>0&&Math.abs(z)<.005?(z<0?'−':'')+'不足 0.01':fmt11(z);
  const value=z=>number(z)+unit;
  let actual=(k==='portion'&&v>0?'+':'')+value(v),target=(strict?'高于 ':'至少 ')+value(n);
  const gap=Math.abs(n-v);
  let miss=name+'还差 '+value(gap)+'。';
  if(repay){target='还清';if(ok)actual='已还清';miss=name+'还剩 '+value(v)+'。'}
  if(k==='control'){target='超过 50%';miss='周家持股没有超过一半。'}
  if(k==='merger'){target='仍持股';miss=h.z.r.end12.shareSale?'林家为还债卖掉了收购时拿到的股份。':'港企重整，林家在收购时拿到的股份归零了。'}
  if(k==='average')miss='这 40 户的平均净资产没有超过开局。';
  if(k==='bank'&&v<0)miss='公司已透支 '+value(-v)+'。';
  if(k==='venture')miss='创业公司估值 '+value(v)+'，离目标还差 '+value(gap)+'。';
  if(k==='shop'&&v<0)miss='维修店累计亏了 '+value(-v)+'。';
  if(k==='portion')miss='这 40 户的财富占比还差 '+value(gap)+'。';
  if(k==='independent')miss='林家还没连续三年靠收入付清生活开销。';
  if(k==='steady')miss='有稳定工作的年数还差 '+value(gap)+'。';
  if(k==='profit')miss='最近五年只有 '+fmt11(v)+' 年盈利。';
  if(k==='passive')miss='按每年提取 3.5% 算，港外投资每年还差 '+value(gap)+'。';
  if(k==='wage')miss='工人家庭平均劳动收入比周砚接手时低。';
  return [name,actual,target,miss]
 }
 const primary=failed.find(q=>['coop','sold','failed','closed','merger','venture','shop'].includes(q.key))||failed[0],more=failed.length-1;
 const info=pass?'':'<span class="why15">'+line(primary)[3]+(more>0?'另有 '+more+' 项未达成。':'')+'</span>';
 const detail=[...failed,...checks.filter(q=>q.pass)].map(q=>{
  const [label,actual,target]=line(q);
  return '<tr class="'+(q.pass?'met15':'miss15')+'"><th scope="row"><i aria-label="'+(q.pass?'达成':'未达成')+'">'+(q.pass?'✓':'×')+'</i>'+label+'</th><td>'+actual+'</td><td>'+target+'</td></tr>'
 }).join('');
 const route=late&&t===1&&g===3&&a.coop&&(h.version===16||!['failed','closed'].includes(h.z.r.end12.ventureState))?business15(h):'';
 const notes=[
  ['连任只看 2033 年的选举结果。','货运量看实际装卸的货物。消费指数以 2030 年初为 100。','只看全城净资产最低的 40 户，和 2030 年初比较。','公共净资产已扣除市政府的债务。'],
  ['',late?'连续自立指不用借住，日常收入够付开销。':'','',late?'入股后，生意有三种达标方式，满足一种即可。<br>· 维修店还在营业，累计净赚至少 4 万。<br>· 创业公司估值至少 12 万。<br>· 被收购后，林家仍持有港企股份。':''],
  ['', '和周砚接手时相比，企业估值至少增长 '+(late?'75':'35')+'%。周家持有的股份至少值当年家产的 '+(late?'1.4':'1.2')+' 倍。','按港外投资每年可提取 3.5% 计算。','工人家庭年收入只算劳动收入，和周砚接手时相比。家庭净资产指周家，和 2030 年初相比。']
 ][t][g];
 return '<details class="goal15"'+(!pass?' open':'')+'><summary><span class="tag15 '+(pass?'pos':'neg')+'">'+(pass?'达成':'未达成')+'</span><span>'+titles13[t]+' · '+BX13.goalNames(h.version)[t][g]+'</span>'+info+'</summary>'+
 '<table class="audit15"><thead><tr><th>考核项目</th><th>'+year+' 年现状</th><th>原目标</th></tr></thead><tbody>'+detail+'</tbody></table>'+route+(notes?'<p class="note15">'+notes+'</p>':'')+'</details>'
}
function score13(h,late){
 const {row:a,r}=h.z,x=h.s,year=late?'2061':'2041',good=a[late?'win':'win41'],all=a[late?'all61':'all41'];
 const summary=good?'三方共赢':all?'三人都达标了，北汐还没有':'三个人的目标';
 const city=a[late?'city':'city41'],miss=[];
 if((late?a.jobs:a.jobs41)<1000)miss.push('岗位不够 1,000 个');
 if((late?a.cargo:a.cargo41)<=88)miss.push('货运没超过 88 万吨');
 if((late?a.gov:a.gov41)<0)miss.push('市财政还欠债');
 if(late?r.town.stage:x.civic.stage)miss.push('市政府还不能自己决定预算');
 return '<section class="summary13"><div class="barhead11"><h3>'+summary+'</h3><small>'+year+' 年'+(late?'':' · 阶段进展')+'</small></div>'+h.goals.map((g,t)=>receipt15(h,t,g,late)).join('')+'<p class="impact11">'+(city?'北汐达标。货运量超过 88 万吨，岗位至少 1,000 个，市财政没有欠债，也能自己决定预算。':'北汐未达成目标。'+miss.join('，')+'。')+'</p>'+inequality13(a,late)+'</section>'
}
function end13(h,readOnly){
 const {p,row:a}=h.z,x=h.s;
 const title=a.win41?'三个人的目标都实现了':x.lin.board?'林家借住的那间屋':a.l41<0?'工资单背面的欠款':a.emp41>=4?'工友走进了董事会':x.house==='自住房'?'家里多了一把钥匙':x.renew?'船东签了长约':'最后一班船离港之后';
 const tools=readOnly?'':'<div class="replay7"><button class="plain" data-branch7>改写历史</button><button class="primary" data-reset7>再开一局</button></div>';
 const last=(!readOnly&&past)?BX13.play(h.seed,past.commands,h.version):null;
 const compare=last?'<details><summary>比上一次改变了什么？</summary>'+table6(['2041 年','上局','本局'],[['岗位','jobs41'],['市财政','gov41'],['林家净资产','l41'],['周家净资产','z41']].map(([label,key])=>[label,fmt11(last.z.row[key]),fmt11(a[key])]))+'<p>两局的市场行情相同，金额单位为万元。</p></details>':'';
 return '<div class="final7"><div class="kicker7">北汐 · 2041 年末　/　'+edition13(h.version)+'</div><h1>'+title+'</h1>'+parents11(h,p)+score13(h,false)+jump6()+(readOnly?'':CityLens91.markup(art7(x.renew?4:17)))+end9(x)+
 '<details><summary>十二年的选择 · '+lawName13(h)+'</summary>'+history13(h)+ledgerLines7(h.log,2,true,lawName13(h))+'</details><details><summary>林家的住房和债务</summary>'+home9(h)+'</details>'+compare+codeCard(h.code)+tools+envelope6(h.code)+'</div>'
}
function branch13(){
 pop('改写历史','<h2>从哪一年重新选择？</h2><p>保留之前的决定、行情和随机种子。从这一届开始，连人生目标也可以换。</p><div class="picks7">'+titles13.map((name,t)=>'<button class="plain stretch" data-restart13="'+t+'">'+(2030+4*t)+' 年 · '+name+'　'+BX13.goalNames(game13.version)[t][game13.goals[t]]+'</button>').join('')+'</div>');
 modal.querySelectorAll('[data-restart13]').forEach(btn=>btn.onclick=()=>{modal.close();remember(commands);commands=commands.slice(0,10*Number(btn.dataset.restart13));read(commands);save();render();window.scrollTo(0,0)})
}
function staffStory16(h){
 const {row:a,B}=h.z;
 const reason={gift:'周家赠股',coop:'工程款换股',award:'员工入股',pact:'签订增持协议',fund:'用利润买股',talk:'新签五年购股协议',follow:'按五年协议买股',wipe:'重整，股份归零',swap:'收购时发行新股'};
 const log=B.staffLog;
 const first=log.find(x=>x.after>=4),drop=log.find(x=>x.before>=4&&x.after<4);
 const line=drop?drop.y+' 年'+(drop.kind==='wipe'?'公司重整，员工的股份也归零了。':'港企发行新股收购公司，员工持股降到 '+fmt11(drop.after)+'%。'+(a.emp61>=4?'后来又增持到了 4% 以上。':'到 2061 年还没回到 4%。')):first?first.y+' 年，员工第一次拿到了董事席位。':a.staff===2?'有协议也要等公司赚钱，账上还得留够周转金。这些年，员工始终没攒够 4% 的股份。':'员工持股一直不到 4%，没能拿到董事席位。';
 return '<details class="business15"><summary>员工持股记录 · 2061 年持股 '+fmt11(a.emp61)+'%</summary><p>'+line+'</p>'+(log.length?table6(['年份','变动原因','员工持股'],log.map(v=>[v.y,reason[v.kind]+(v.paid?' · '+fmt11(v.paid)+' 万':''),fmt11(v.after)+'%'])):'')+'<p class="note15">持股会替全体员工持股。林家靠创业公司换来的股份另算。</p></details>'
}
function letter13(h){
 const {row:a,r,B}=h.z,k=r.youth.children[1],z=r.youth.children[2],f=fmt11;
 const badge=(name,msg)=>'<div class="seal82"><small>✦　特别结局　✦</small><h2>'+name+'</h2><p>'+msg+'</p></div>';
 const coop=a.z===3&&a.zhou;
 const voice=coop?'“小时候，我以为坐在长桌那头的人都姓周。今天厂里要换一批吊机，先开口的是当年和林叔一起修设备的师傅。”':a.emp41&&r.firm?'公司重整时，员工持股会和周家一样，原来的股份都清了零。':a.emp61?'工友手里还有股份。能不能像过去一样挣到钱，得看码头还留了多少活。':'当年的工友没能在股东会上留下席位。';
 const cover=coop?badge('长桌旁，多了一把椅子','工友保住了股份、工作和收入，周家也保住了家业。'):'';
 const ch=a.both?badge('二十年后，北汐再次实现三方共赢','2041 年和 2061 年，三个人都实现了各自的目标，北汐也两次达标。'):'';
 const edu=['当年家里把工钱攒了下来。','当年为了办书屋，林川少挣了 1.5 万。','工友们合办了小工坊，林家出了 0.6 万。'][a.prep]+['买房前没另存教育金。','另留 4 万教育金，花 1 万买了辅导课。','另花 1 万买了辅导课。','另留 4 万教育金。'][a.study]+
  (h.B.college?'2055 年，这笔钱回到了家里。':'')+(k.school?'入学时家里付了 '+f(k.fee)+' 万，获得资助 '+f(k.grant)+' 万。':'最后孩子没再升学。');
 const famous=r.youth.children.filter(c=>c.role>=15&&c.role<=17).map(c=>badge(['聚光灯下','画展开幕','球场上的欢呼'][c.role-15],names6[c.j]+'的孩子'+kinds10[c.role]+'，这一年的工作收入是 '+f(c.wage)+' 万元。')).join('');
 return famous+ch+cover+score13(h,true)+(h.version===16?staffStory16(h):'')+(a.z===3||a.emp41||a.emp61?'<section class="voice13"><b>周家孩子的手记</b><p>'+voice+'</p><small>持股会到 2061 年持有 '+f(a.emp61)+'%，成立以来合计分到 '+f(a.divEmp)+' 万。周家的孩子如今'+kinds10[z.role]+'。</small></section>':'')+
 '<section class="planReview111"><b>林家当年的取舍</b>'+(a.l===3?'':business15(h))+'<p>'+edu+'</p><p>'+planText111(h.s.plan111,r)+'</p><details data-check111><summary>2037 年换个选择，后来会怎样？</summary><div></div></details></section>'+
 '<details><summary>'+lawName13(h)+' · 钱最后去了哪里？</summary><p>林家二十年间拿到 '+f(B.linSum)+' 万政策分红。公共投资基金累计拨回市财政 '+f(B.publicPayout)+' 万，期末价值 '+f(B.capital)+' 万。</p><p>公共净资产从 2041 年的 '+f(a.public41)+' 万变成 '+f(a.public61)+' 万。居民信托账户还剩 '+f(B.asset)+' 万，周家的港外投资还有 '+f(a.out61)+' 万。</p></details>'
}
function compare13(h){
 const pre=h.moves.slice(0,17),q=BX13.play(h.seed,pre,h.version).q;
 return '<p>只改当年的长期安排，沿用相同行情。金额为万。</p>'+table6(['安排','2041 现金','2061 家产','共赢'],q.labels.map((name,i)=>{
  try{const cmd=h.moves.slice();cmd[17]=i;
   const next=BX13.play(h.seed,cmd,h.version);
   if(next.log.some((v,j)=>j>=10&&!v.v&&v.title!==h.log[j].title))return [name,'后续选择不同','—','—'];
   const a=next.z.row;return [name,fmt11(a.cash41),fmt11(a.l61),a.win?'是':'否']
  }catch{return [name,'条件已变化','—','—']}
 }))
}

