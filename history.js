'use strict';
function simulate(actions,edition=2,seed=0,live=true){
 if(![1,2,3,4,5,6,7].includes(edition)||!Array.isArray(actions)||actions.length>((live===9||live===91||live===11||live===111)?24:edition>=6?23:edition>=4?21:20))throw Error('invalid history');
 let s=start(edition),term=0,mode='year',log=[];
 if(edition>=3){if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('seed');s.seed=seed;if(edition>=4)s=launch4(seed,edition)}
 if(edition===7&&live)s.ward=Ward82.start(seed);
 if((live===9||live===91||live===11||live===111)&&edition===7)s=District9.start(s);
 // BX9 and older saves preserve the historical absent apprenticeship flag.
 // Set the missing policy to false before any new 9.1 household makes an enrolment decision.
 if((live===91||live===11||live===111)&&edition===7)s.apprentice=false;
 if((live===11||live===111)&&edition===7)s.v11=true;
 if(live===111&&edition===7)s.v111=true;
 for(const a of actions){
  if(!Number.isInteger(a)||a<0||a>3)throw Error('invalid action');
  let n=s.track.length,year=2030+n;
  if(mode==='hearing'){s=District9.hearing(s,a); mode='vote'}else if(mode==='mandate'){
   if(edition<6||![8,12].includes(n)||!s.v111&&n===8&&s.house!=='自住房'&&a>=2)throw Error('choice');
   if(n===8&&s.v111)s={...s,plan111:contract111(s,a)};
   s={...s,[n===8?'workerPlan':'creditPlan']:a};mode='vote';
  }else if(mode==='law'){s=legislate(s,a);mode='year'}else if(mode==='year'){
   const page=edition===7?stories7(s,n):optionsFor(s,n),o=page.choices[a];if(!o||o.block)throw Error('choice');
   if(edition===7){
    const res=annual4(s,n,o.id,o.cost);
    res.d.promises=o.tag?[...(s.promises||[]),o.tag]:(s.promises||[]);
    Object.assign(o,res);
   }
   const prev=s;s=apply(s,o);if(s.civic)s=District9.year(prev,s,n,o.d);else if(s.ward)s.ward=s.ward.map(h=>Ward82.next(h,s,n));log.push({year,title:o.title,chapter:page.title,detail:o.after,d:o.d,s,bill:o.bill});
   if(s.civic&&n===3)mode='hearing';else if(edition>=6&&(n===7||n===11))mode='mandate';else if(s.track.length%4===0)mode='vote';else if(edition>=4&&n===0)mode='law';
  }else if(mode==='vote'&&s.ward){
   const z=(s.civic?District9:Ward82).election(s,term,a);s=z.s;
   if(term===2)s={...s,votes:s.votes.map((vote,i)=>i===1?{...vote,check:judge(s,1)}:vote)};
   log.push({year:year-1,...z.entry,s});mode='result';
  }else if(mode==='vote'&&(a===0||a===1)){
   const b=ballot(s,term);s=elect(s,term,a);
   if(edition===7&&term===2)s={...s,votes:s.votes.map((vote,i)=>i===1?{...vote,check:judge(s,1)}:vote)};
   const v=s.votes[term],p=b.tickets[v.winner];
   log.push({year:year-1,title:p.title+'胜选',chapter:'年末选举',detail:'你投给了'+parties[a]+'。'+p.title+'兑现承诺。'+p.desc,d:p.d,s,v});
   mode='result';
  }else if(mode==='result'&&a===2){
   if(term===2)mode='end';else{term++;mode='handoff'}
  }else if(mode==='handoff'&&a===3) mode='year';
  else throw Error('step');
 }
 return {s,term,mode,log};
}
function encodePlay(moves,edition,seed,live=true){
 if(edition===7&&[13,14,15,16].includes(live))return BX13.encode(moves,seed,live);
 if(moves.length<(edition>=4?20:19))return '';
 if(edition===7&&(live===9||live===91||live===11||live===111))return moves.length<23?'':'BX'+live+'-'+seed.toString(36).toUpperCase()+'-'+[0,9,17].map(k=>moves.slice(k,k+(k?6:7)).map(a=>'ABCD'[a]).join('')).join('-');
 if(edition===7)return moves.length<22?'':(live?'BX82-':'BX7-')+seed.toString(36).toUpperCase()+'-'+[0,8,16].map(k=>moves.slice(k,k+6).map(a=>'ABCD'[a]).join('')).join('-');
 let marker='',suffix='';
 if(edition===6){
  if(moves.length<22)return '';
  suffix='-'+moves[12]+moves[20];
  moves=moves.filter((_,i)=>i!==12&&i!==20);
 }
 if(edition>=4){marker='IDP'[moves[1]]+'-';moves=[moves[0],...moves.slice(2)]}
 return 'BX'+edition+'-'+(edition>=3?seed.toString(36).toUpperCase()+'-':'')+marker+[0,7,14].map(i=>moves.slice(i,i+4).map(a=>'ABC'[a]).join('')+'GX'[moves[i+4]]).join('-')+suffix;
}
function decodePlay(text){
 let str=text.toUpperCase().replace(/\s/g,'');
 if(/^BX1[3456]-/.test(str))return BX13.decode(str);
 if(/^BX(?:91?|111?)-(0|[1-9A-Z][0-9A-Z]{0,6})-[ABCD]{7}(-[ABCD]{6}){2}$/.test(str)){
  const [_,raw,...parts]=str.split('-'),moves=[];
  for(const [i,p] of parts.entries()){if(i)moves.push(3);moves.push(...[...p].map(k=>'ABCD'.indexOf(k)),2)}
  return {moves,edition:7,live:str.startsWith('BX111-')?111:str.startsWith('BX11-')?11:str.startsWith('BX91-')?91:9,seed:parseInt(raw,36)};
 }
 if(/^BX(?:7|82)-(0|[1-9A-Z][0-9A-Z]{0,6})(-[ABCD]{6}){3}$/.test(str)){
  const [_,raw,...parts]=str.split('-'),moves=[];
  for(const [i,p] of parts.entries()){if(i)moves.push(3);moves.push(...[...p].map(k=>'ABCD'.indexOf(k)),2)}
  return {moves,edition:7,live:str.startsWith("BX82-"),seed:parseInt(raw,36)};
 }
 if(/^BX6-/.test(str)){
  if(!/-[0-3]{2}$/.test(str))throw Error('plans');
  const prior=decodePlay(str.slice(0,-3).replace(/^BX6-/,'BX5-'));
  prior.moves.splice(12,0,Number(str.at(-2)));
  prior.moves.splice(20,0,Number(str.at(-1)));
  return {...prior,edition:6};
 }
 if(!/^BX(?:[12]|3-(?:0|[1-9A-Z][0-9A-Z]{0,6})|[45]-(?:0|[1-9A-Z][0-9A-Z]{0,6})-[IDP])(-[ABC]{4}[GX]){3}$/.test(str))throw Error('invalid');
 const moves=[];
 str.split('-').slice(-3).forEach((w,t)=>{
  if(t)moves.push(3);
  moves.push(...[...w.slice(0,4)].map(ch=>'ABC'.indexOf(ch)),'GX'.indexOf(w[4]),2);
 });
 if(Number(str[2])>=4)moves.splice(1,0,'IDP'.indexOf(str.split('-')[2]));
 return {moves,edition:Number(str[2]),seed:Number(str[2])>=3?parseInt(str.split('-')[1],36):0};
}
function replayCode(code){
 if(typeof code==='string'&&/^BX1[3456]-/.test(code.trim().toUpperCase()))return BX13.replay(code.replace(/\s/g,''));
 const {moves,edition,seed,live}=decodePlay(code);
 return {...simulate(moves,edition,seed,live),moves,code:encodePlay(moves,edition,seed,live)};
}
const versionName=v=>v===1?'初版':v===2?'第二版':v===3?'第三版':v===4?'第四版':v===5?'第五版':v===6?'第六版':'第七版';
function cashLedger(h){
 if(h.s.edition>=4)return ledgerHome4(h);
 const rent=h.s.house==='长租房';
 const v1=h.s.edition===1;
 const latest=h.log.filter(l=>l.year>=2038&&!l.v);
 const awards=latest.reduce((sum,l)=>sum+(l.d.flow?.award||0),0);
 const total=(key)=>latest.reduce((sum,l)=>sum+(l.d.flow?.[key]||0),0);
 const begin=h.log[9].s.cash,change=h.s.cash-begin;
 const statement=v1?'初版第三届不结算工资和住房支出，只记奖金、补贴、分成与周转款。不能从这份结余判断林川后来是否有工作。':
 '四年扣除基本生活费后共得 '+total('pay')+' 万，'+(rent?'房租':'房贷')+'共 '+total('cost')+' 万。'+(awards?'奖金和分成另得 '+awards+' 万。':'')+(h.log[14].d.cash?'选后补贴 '+h.log[14].d.cash+' 万。':'')+(total('repay')?'还周转款 '+total('repay')+' 万。':'');
 const home=h.s.edition===3?(rent?'签约当天，手头有 '+h.log[7].s.cash+' 万，首付要 '+h.s.price+' 万。林家交了 2 万互助金，选择长租。':'首付 '+h.s.price+' 万，加上四年还掉的 4 万本金，都算在住房权益里。'):rent?'2037 年交房时，林家有 '+(h.log[8].s.cash+2)+' 万，'+(h.log[8].s.cash+2<h.s.price?'离首付还差 '+(h.s.price-h.log[8].s.cash-2)+' 万。':'足够付 '+h.s.price+' 万首付。')+'最终选择长租，只交了 2 万互助金。':'2037 年支付的 '+h.s.price+' 万首付'+(v1?'已转入住房。':'和四年还掉的 4 万本金在房子里。');
 const lastJob=v1?'':'<p class="jobNote"><b>2041 · '+h.s.station+'</b>　'+h.s.flow.why+'</p>';
 return '<div class="sheet"><h3>林家这四年的钱去了哪里？</h3>'+lastJob+'<div class="cashTrack"><div>2037 年末<b>'+begin+' 万</b></div><div>四年变化<b>'+plus(change)+' 万</b></div><div>2041 年末<b>'+h.s.cash+' 万</b></div></div><p>'+statement+'</p><p>'+home+'</p>'+
 '<details><summary>逐年核账</summary>'+latest.map(l=>'<div class="receipt"><b>'+l.year+' 年　'+money(l.s.cash)+'</b><p>'+(l.bill||l.title+'，林家现金变化 '+plus(l.d.cash||0)+' 万。')+'</p></div>').join('')+'<p>2041 年大选后另得补贴 '+(h.log[14].d.cash||0)+' 万。</p></details>'+alternate(h)+'</div>';
}
// Repeat all 12 individual choices and 3 ballots except the equipment tender.
// The other 99 votes and their policy consequences are recomputed by the game.
function alternate(h){
 if(h.s.edition===1 || !h.moves)return '';
 const alt=h.moves.slice();
 if(h.s.civic)return '';
 if(h.s.edition===7){
  // A changed bid may make the subsequent agenda or an action impossible.
  const scene=stories7(h.log[10].s,9);
  const variants=[];
  for(const [a,option] of scene.choices.entries()){
   if(a===alt[17])continue;
   const moves=alt.slice();moves[17]=a;
   let viable=true;
   for(const i of [18,19]){
    const curr=simulate(moves.slice(0,i),7,h.s.seed).s;
    const choices=stories7(curr,i-8).choices;
    const pos=choices.findIndex(o=>o.title===h.log[i-6].title);
    if(pos<0){viable=false;break}
    moves[i]=pos;
   }
   if(!viable){variants.push('<p>改成「'+option.title+'」后，后续议案也变了，不能沿用本局的决定。</p>');continue}
   const x=simulate(moves,7,h.s.seed).s;
   variants.push('<p>改成「'+option.title+'」，林家手头'+money7(x.cash)+'，公司账上'+money7(x.bank)+'，全市 '+x.jobs+' 个岗位。</p>');
  }
  return '<div class="fork"><b>如果只改 2039 年的订单</b><p>当时你选了「'+h.log[11].title+'」。保持其他选择和你投的票不变，其他市民重新投票。</p>'+variants.join('')+'</div>';
 }
 const index=h.s.edition===6?17:h.s.edition>=4?16:15;
 alt[index]=alt[index]===0?1:0;
 const r=simulate(alt,h.s.edition,h.s.seed),x=r.s;
 const votesChanged=x.party!==h.s.party;
 return '<div class="fork"><b>如果只改 2039 年那张订单</b><p>当时你选了「'+h.log[11].title+'」。如果改为「'+r.log[11].title+'」，你的其余选择和三张选票都不变，'+(votesChanged?'其他选民会让'+parties[x.party]+'赢得最后一届。':'')+'到 2041 年，林川会是'+(x.station==='待业'?'待业状态':x.station)+'，林家'+money(x.cash)+'，公司'+money(x.bank)+'，全市有 '+x.jobs+' 个岗位。</p></div>';
}
function epilogue(h){
 const x=h.s,from=h.log[9].s,renting=x.house==='长租房';
 if(x.edition>=3)return story3(h);
 if(x.edition===1)return {title:renting?'长租合同签完之后':'拿到钥匙以后',lead:'这是一局按初版规则结算的记录。'+(renting?'林家选择了长租。':'林家付了首付。')+'这份档案没有记录 2038 年以后的就业状况。'};
 const flow=x.flow;
 let title,lead;
 if(x.cash<0){
  title=renting?'租约还没到期，存款先见了底':'有了钥匙，却要借钱过年';
  lead=(flow.repay?'2041 年，周转款到期。银行扣走了 '+flow.repay+' 万。':'到了年底，林川把账单一张张摊在饭桌上。')+'林家从四年前的 '+from.cash+' 万走到今天，还欠 '+(-x.cash)+' 万。';
 }else if(!flow.secure){
  title=x.station==='待业'?'码头没再叫林川上工':'船靠岸了，林川还在等电话';
  lead='“明天去上班吗？”孩子问。林川把手机的铃声开到最大。'+(flow.cost>flow.pay?'按眼下的收支，每年还差 '+(flow.cost-flow.pay)+' 万。':'今年的活勉强够用，下一年的工时没人保证。');
 }else if(x.coop&&x.track[9]==='local'){
  title='修理铺拿到了十年的活';
  lead='林川把新合同压在玻璃板下。五年前你和工友凑的那 3 万，换来了今天这间车间。后来你坐到了董事长的位置，又在合同的另一头签了字。';
 }else if(hiredAway(x)){
  title='北汐的灯火，在回家的路上';
  lead='林川还有一份稳定的工钱。只是从 2035 年带着工友去邻港起，孩子看见他最多的地方，成了手机屏幕。';
 }else if(x.skill&&x.track[9]==='out'){
  title='吊机下换了一批人，他留了下来';
  lead='装卸工牌作废的那天，林川拿出了 2034 年考下的维修证。老同事还在等开工的消息，他去了设备巡检组。';
 }else if(renting){
  title=x.cash>=x.price?'首付攒够了，租约还剩一年':'五年的租约，只剩最后一年';
  lead='2037 年你用 2 万修好了漏雨的屋顶，也锁住五年租金。林川现在是'+x.station+'。'+(x.cash>=x.price?'若按当年的首付，他已攒够了钱。下一次可以自己决定搬不搬。':'按当年的标准，离首付还差 '+(x.price-x.cash)+' 万。');
 }else{
  title=x.cash<3?'门上有了名字，存折却薄了':'这扇门，明年还用同一把钥匙';
  lead='孩子把身高刻在了门框上。搬进来四年，林川现在是'+x.station+'。'+(x.cash<3?'再遇到断工，家里的应急金已经不够 3 万。':'房贷照还，家里也留住了应急金。');
 }
 return {title,lead};
}
function consequences(s,n,log){
 if(s.edition>=4)return traces4(s,n,log);
 if(s.edition===3)return echoes(s,n,log);
 const row=(i,why)=>({i,why});
 const list=log.filter(l=>!l.v);
 const effect=(i,k)=>list[i].d[k]||0;
 const job0=s.auto===0?'180 人离岗，林川也失去了固定工作。':'林川保住了理货员岗位。';
 const site='首付定为 '+s.price+' 万'+(s.edition===2?'，长租每年 '+rentFor(s)+' 万。':'。');
 let out=[];
 switch(n){
 case 1:out=[row(0,job0)];break;
 case 2:out=[row(1,'当年市财政支出 '+(-effect(1,'fund'))+' 万，今天还能动用 '+s.fund+' 万。')];break;
 case 3:out=[row(0,'在原来 100 万吨基础上增加 '+effect(0,'cap')+' 万吨。'),...(effect(1,'cap')?[row(1,'技校带来 4 万吨年运力。')]:[]),row(2,effect(2,'cap')?'货运站又增加 6 万吨年运力。':'这块地没用于货运，运力不变。')];break;
 case 4:out=[row(0,job0),row(1,s.training?'技校名额免去 4 万学费。':s.apprentice?'当时公司出资，今天有带薪学徒岗。':'林家拿了 4 万补贴，学费要自己掏。'),row(3,s.contract?'主航线在本港，本地工时更足。':'主航线去了邻港，本港工时缩短。')];break;
 case 5:out=[row(4,s.skill?'证书让你可以竞聘组长。':s.employed?'没拿到维修证，但你仍能代表工友。':'你已离开本港，不能代表这里的工友。')];break;
 case 6:out=[row(5,'这一年林家现金变化 '+plus(effect(5,'cash'))+' 万，拿出 3 万后'+money(s.cash-3)+'。'),row(3,s.edition===2?'这批订单决定修理铺明年能分 '+(s.contract?10:6)+' 万。':'航线决定了当地的工作机会。')];break;
 case 7:out=[row(2,site),row(6,'去年的决定让你今年拿到 '+(s.edition===2?secondPay(s):s.coop?10:s.exclusive?2:s.skill?6:4)+' 万。')];break;
 case 8:out=[row(5,s.union?'外包必须另付 240 万补偿。':'没有集体合同，外包无需另付补偿。'),row(7,s.edition===2?'林家'+housingBill(s)+(hiredAway(s)?'，目前靠邻港的外运合同生活。':'，从今年开始逐年扣除。'):'林家现在住在'+s.house+'。')];break;
 case 9:out=[row(5,s.union?'赔偿条款把外包成本从 140 万抬到 380 万。':'没签集体合同，外包只需 140 万。'),row(6,s.coop?'修理铺开成了，今天多了一份 190 万的报价。':'修理铺没开成，无法接下本地合同。'),s.edition===2?row(4,hiredAway(s)?'林川后来转到邻港，本港外包不影响他的外运工作。':s.skill?'当年拿到的维修证能让林川在外包后转做巡检。':'林川没有维修证，装卸一旦外包，今年就得待业。'):row(8,'公司可用现金 '+s.bank+' 万。')];break;
 case 10:out=[row(9,'改造前 '+list[8].s.cap+' 万吨，增加 '+effect(9,'cap')+' 万吨后，'+(s.cap>=renewalLine(s)?'已达到 '+renewalLine(s)+' 万吨。':'离长约还差 '+(renewalLine(s)-s.cap)+' 万吨。')),row(8,s.debt?'明年须归还 440 万。':'明年没有到期的定期贷款。')];break;
 case 11:out=[row(8,'当时周家持股 '+list[8].s.share+'%，'+(s.debt?'今天先还 '+s.debt+' 万。':'没有定期贷款要还。')),row(10,(s.renew?'长约':'短单')+'扣除赶工费后，公司现金变化 '+plus(effect(10,'bank'))+' 万。')];if(s.loan)out.push(row(7,'今天林家须还周转款 '+s.loan+' 万。'));break;
 }
 out.sort((a,b)=>a.i-b.i);return out.map(({i,why})=>({year:2030+i,person:roles[i>>2].short,title:list[i].title,why}));
}

