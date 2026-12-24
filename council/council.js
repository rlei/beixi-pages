'use strict';
(()=>{
 const $=id=>document.getElementById(id), names=['港湾党','新航党'], colors=['#006f69','#b74c20'];
 const city=[['pop','常住人口','人',0],['u','失业率','%',2],['cargo','货运量','万吨',0],['fund','财政余额','万元',0]];
 const life=[['employed','全市就业','人',0],['gdp','全市产出','万元',0],['pay','人均工资额','万元',2],['consumer','人均消费','万元',2],['labor','劳动份额','%',2]];
 const fiscal=[['fund','年末余额','万元',0],['change','全年增减','万元',1],['special','专项支出','万元',1],['drawn','动用结余','万元',1]];
 const query=new URLSearchParams(location.search);
 const focusYear=Number(query.get('year'));
 const port=[['jobs','港企岗位','个',0],['cap','港口运力','万吨',0],['bank','港企现金','万元',1],['share','周家股份','%',2],['emp','员工股份','%',2]];
 const fmt=(n,d=0)=>n.toLocaleString('zh-CN',{maximumFractionDigits:d,minimumFractionDigits:d});
 // Compare the values as shown, including amounts rounded to whole 万元.
 const shown=(n,d)=>Number(fmt(n,d).replaceAll(',',''));
 const difference=(a,b,d)=>Number((shown(a,d)-shown(b,d)).toFixed(d));
 const delta=(n,d=0)=>(n>0?'+':'')+fmt(n,d);
 const options=Array.from($('staff').options,o=>o.textContent);
 const viz=$('viz');
 let session,data,compare,compareName,group=city,at=11,left,step,drag=false,plot=[];
 let paired=false,gaps=false,returnMode='auto';
 const x=i=>left+step*(i+.5-(paired?11:0));
 const col=party=>colors[party]||'#c4c9c4';
 const line=(x,y,x2,y2,c,more='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" '+more+'/>';
 const label=(x,y,s,k,a='start')=>'<text x="'+x+'" y="'+y+'" class="'+k+'" text-anchor="'+a+'">'+s+'</text>';
 function pairTable(title,metrics,first,second){
  const cell=(x,d)=>fmt(x,d);
  return '<table class="comparison"><caption>'+title+'</caption><thead><tr><th>指标</th><th>港湾党</th><th>新航党</th></tr></thead><tbody>'+
    metrics.map(([key,label,unit,d])=>'<tr><th>'+label+'<small>'+unit+'</small></th><td>'+cell(first[key],d)+'</td><td>'+cell(second[key],d)+'</td></tr>').join('')+'</tbody></table>'
 }
 function pairSummary(){
  const stats=p=>{
   const tail=p.rows.slice(12),mean=k=>tail.reduce((n,r)=>n+r[k],0)/tail.length;
   return {u:mean('u'),cargo:mean('cargo'),employed:mean('employed'),pay:mean('pay'),gdp:mean('gdp'),
    school:mean('school')*26,freight:mean('freight')*26,retained:mean('retained'),routes:mean('routes')}
  };
  const a=stats(data),b=stats(compare);
  $('compareTable').innerHTML=pairTable('每年平均',[city[1],life[0],city[2],life[1],life[2]],a,b)+
   pairTable('2064 年末',[city[0],city[1],city[2],city[3]],data.rows.at(-1),compare.rows.at(-1));
  const result=p=>p.reorg?p.reorg+' 年重整':'未重整';
  $('investTable').innerHTML=($('rule').value==='long'?pairTable('跨届投资合计',[['school','技校实训','万元',0],['freight','货运枢纽','万元',0]],a,b):'')+
    '<p class="fine">港企在港湾党执政时'+result(data)+'，在新航党执政时'+result(compare)+'。</p>'
 }
 function compareYear(r,b){
  const diff=(v,d)=>{const n=Number(v.toFixed(d));return n===0?'持平':delta(n,d)};
  const table=(title,metrics)=>'<table class="comparison"><caption>'+title+'</caption><thead><tr><th>指标</th><th>港湾党</th><th>新航党</th><th>差额</th></tr></thead><tbody>'+
   metrics.map(([key,title,unit,d])=>'<tr><th>'+title+'<small>'+unit+'</small></th><td>'+fmt(r[key],d)+'</td><td>'+fmt(b[key],d)+'</td><td>'+diff(difference(r[key],b[key],d),d)+'</td></tr>').join('')+'</tbody></table>';
  let view=table(r.year+' 年 · 港湾党减新航党',group);
  if(r.year<=2038)view+='<p class="fine">两条路径沿用同一段历史，2039 年起分别执政。</p>';
  else{
   view+='<p class="fine">百分比的差额以百分点计。'+(r.u===2.5&&b.u===2.5?'两条路径都达到 2.5% 的失业率下限，可在“民生”中比较产出和工资。':'')+'</p>';
   if(r.policy.long){
    view+=table('当年投入与历届项目的作用',[
     ['school','实训投入','万元',0],['freight','枢纽投入','万元',0],['graduates','有效技能人数','人',0],
     ['retained','转岗就业','人',0],['routes','枢纽潜在订单','万吨',0]])+
     '<p class="fine">投入已包含在工程款内，次年起效。转岗就业为本年有技能且匹配到岗位的人数，潜在订单还受实际运力限制。</p>'
   }
   if(group===fiscal)view+=table('当年收支',[
     ['opening','年初余额','万元',0],['income','一般收入','万元',0],['expense','一般支出','万元',0],['other','其他净变动','万元',0],['works','其中工程款','万元',0]])
  }
  $('readout').innerHTML=view
 }
 function pairPlot(){
  const w=viz.clientWidth,small=w<520,top=34,band=small?86:98,h=top+group.length*band+3;
  left=small?79:115;
  const right=w-8,a=data.rows,b=compare.rows;
  step=(right-left)/27;
  const years=small?[2038,2046,2054,2064]:[2038,2042,2046,2050,2054,2058,2064];
  let svg=label(5,18,'年份','tick');
  for(const yr of years){
   const cx=x(yr-2027);
   svg+=label(yr===2038?left:yr===2064?right:cx,18,yr,'tick',yr===2038?'start':yr===2064?'end':'middle');
   svg+=line(cx,25,cx,h-3,'#dcdccc','stroke-dasharray="2 4"')
  }
  plot=group.map(([key,title,unit,d],j)=>{
   const first=a.slice(11).map(r=>r[key]),second=b.slice(11).map(r=>r[key]),ds=first.map((v,k)=>difference(v,second[k],d));
   const values=first.concat(second),extent=Math.max(...ds.map(Math.abs),10**(-d));
   const lo=gaps?-extent:Math.min(...values),hi=gaps?extent:Math.max(...values);
   const y0=top+band*j,cy=y0+band/2;
   const y=v=>hi===lo?cy:y0+10+(hi-v)/(hi-lo)*(band-20);
   svg+=label(5,cy-23,title,'metric')+label(5,cy+32,gaps&&unit==='%'?'百分点':unit,'unit')+line(left,y0+band,right,y0+band,'#d4d7ca');
   if(gaps){
    svg+=line(left,cy,right,cy,'#9bada8');
    ds.forEach((v,k)=>{
     if(v)svg+='<rect x="'+(x(k+11)-step*.34)+'" y="'+Math.min(cy,y(v))+'" width="'+step*.68+'" height="'+Math.abs(y(v)-cy)+'" fill="'+colors[+(v<0)]+'" opacity=".88"/>'
    })
   }else{
    if(lo<0&&hi>0)svg+=line(left,y(0),right,y(0),'#b2a58c','stroke-dasharray="4 3"');
    for(const [which,arr] of [first,second].entries()){
     svg+='<polyline points="'+arr.map((v,k)=>x(k+11).toFixed(2)+','+y(v).toFixed(2)).join(' ')+'" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="'+colors[which]+'" stroke-width="2.2" '+(which?'stroke-dasharray="5 4"':'')+'/>'
    }
   }
   return {key,title,unit,d,cy,y}
  });
  viz.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+svg+'<g id="cursor"></g></svg>';
  select(at)
 }
 function pairMarker(cx,t,r,b){
  const {key,d,cy,y}=t;
  const number=(num,dy,idx)=>'<text x="5" y="'+(cy+dy)+'" class="number" style="fill:'+colors[idx]+'">'+num+'</text>';
  if(gaps){
   const v=difference(r[key],b[key],d);
   return number(!v?'0':delta(v,d),5,+(v<0))+'<circle cx="'+cx+'" cy="'+y(v)+'" r="3" fill="#163541"/>'
  }
  return number(fmt(r[key],d),-4,0)+number(fmt(b[key],d),14,1)+
    '<circle cx="'+cx+'" cy="'+y(r[key])+'" r="4" fill="'+colors[0]+'" stroke="#fffdf6"/>'+
    '<rect x="'+(cx-3)+'" y="'+(y(b[key])-3)+'" width="6" height="6" fill="'+colors[1]+'" stroke="#fffdf6"/>'
 }
 function plotLines(){
  if(!data||!viz.clientWidth)return;
  if(paired)return pairPlot();
  const w=viz.clientWidth,narrow=w<520,top=47,band=narrow?70:84,h=top+group.length*band+3;
  left=narrow?72:105;
  const right=w-8,rows=data.rows,base=compare.rows;
  step=(right-left)/rows.length;
  const tickYears=w<410?[2027,2038,2050,2064]:w<694?[2027,2034,2038,2046,2054,2064]:[2027,2030,2034,2038,2042,2046,2050,2054,2058,2062,2064];
  let svg=label(5,18,'年份','tick')+label(5,37,'执政党','tick');
  rows.forEach(({year,party,vote},i)=>{
   const cx=x(i),a=left+i*step,c=col(party);
   if(tickYears.includes(year))svg+=label(i===0?left:i===37?right:cx,18,year,'tick',i===0?'start':i===37?'end':'middle');
   svg+='<rect x="'+a+'" y="26" width="'+(step+.25)+'" height="'+(h-29)+'" fill="'+c+'" opacity=".067"/>'+
    '<rect x="'+a+'" y="26" width="'+(step-.55)+'" height="13" fill="'+c+'"/>';
   if(vote)svg+=line(cx,44,cx,h-3,'#9bada8','stroke-dasharray="2 4"')+'<path d="M'+cx+' 33l6 6 -6 6 -6 -6Z" fill="'+col(vote.winner)+'" stroke="#fffdf6" stroke-width="1.5"/>';
  });
  svg+=line(left+step*12,24,left+step*12,h-3,'#8e7759','stroke-dasharray="5 3"');
  plot=group.map(([key,title,unit,d],j)=>{
   const values=rows.concat(base).map(p=>p[key]),lo=Math.min(...values),hi=Math.max(...values);
   const y0=top+band*j,cy=y0+band/2;
   const y=v=>hi===lo?cy:y0+12+(hi-v)/(hi-lo)*(band-24);
   const path=(arr,style)=>'<polyline points="'+arr.map((r,i)=>x(i).toFixed(2)+','+y(r[key]).toFixed(2)).join(' ')+'" fill="none" stroke-linecap="round" stroke-linejoin="round" '+style+'/>';
   svg+=label(5,cy-13,title,'metric')+label(5,cy+23,unit,'unit')+line(left,y0+band,right,y0+band,'#d4d7ca');
   if(lo<0&&hi>0)svg+=line(left,y(0),right,y(0),'#b2a58c','stroke-dasharray="4 3"')+label(left+2,y(0)-3,0,'unit');
   if($('overlay').checked)svg+=path(base,'stroke="#79878c" stroke-dasharray="4 4" stroke-width="1.8"');
   svg+=path(rows,'stroke="#163f50" stroke-width="2.1"');
   return {key,title,unit,d,cy,y}
  });
  viz.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+svg+'<g id="cursor"></g></svg>';
  select(at)
 }
 function accounts(r,b,q){
  const money=n=>fmt(n,2),entry=(label,value)=>'<div class="entry"><span>'+label+'</span><b>'+value+'</b></div>';
  const figures=[['年初余额',money(r.opening)],['本年净变化',delta(r.change,2)],['年末余额',money(r.fund)]];
  let view='<div class="statement">'+figures.map(([k,v])=>'<div><small>'+k+' · 万元</small><b>'+v+'</b></div>').join('')+'</div>';
  if(q){
   const why=!q.flexible?'沿用旧专项上限，不追加拨款。':q.stage?'财政受限，暂停追加拨款。':
     '预留目标 '+fmt(q.reserve)+' 万，可用结余 '+money(q.available)+' 万。'+(q.extra?'本年从中安排 '+fmt(q.extra)+' 万。':'本年不追加。');
   view+='<p class="explain">'+why+'常规专项 '+fmt(q.regular)+' 万，两党按同一笔 <b>'+fmt(q.regular+q.extra)+' 万元</b> 编预算。</p>';
   const plan=p=>{
    const active=p.party===q.party;
    const schedule=p.party===0?[['社区岗 · '+p.posts+' 个',p.postCost],['转岗辅导',p.counsel],['失业金加发',p.reliefPlan]]:
      [['招揽货源',p.promotion],['扩建泊位',p.slots*32],['货运接驳',p.links]];
    return '<section><h3>'+names[p.party]+'<small>'+(active?'执政预算':'假设预算')+'</small></h3>'+
      schedule.map(([title,cost])=>entry(title,cost?fmt(cost,Number.isInteger(cost)?0:2):'0')).join('')+'</section>'
   };
   const plans=q.party===0?[q,q.other]:[q.other,q];
   view+='<div class="plan">'+plans.map(plan).join('')+'</div>';
   const left=Math.round((q.extra-q.spent)*100)/100;
   const line=q.party===0?'购买 '+q.posts+' 个社区岗位'+(q.addedPosts?'，其中 '+q.addedPosts+' 个由结余支付':'')+'。'+(q.reliefPlan?'实际加发 '+money(q.relief)+' 万失业补助。':''):
    (q.slots?'次年增加 '+q.slots+' 万吨运力。':'本年没有新增泊位。')+'招揽带来 '+q.outreach+' 万吨潜在订单。';
   view+='<p class="actual"><b>'+names[q.party]+'实际支出 '+money(q.limit)+' 万。</b>'+line+
    (left>0?'未用的 '+money(left)+' 万留在账上。':'')+(q.activeLinks?'往年接驳项目本年争取到 '+q.linked+' 万吨潜在订单。':'')+'</p>';
  }else view+='<p class="explain">'+(r.year<2039?'2039 年起才有两党年度专项，前十二年按复盘码结算。':'BX27 原规则没有追加两党年度专项。')+'</p>';
  if($('overlay').checked&&r.year>2038){
   view+='<p class="note">'+compareName+'同期　余额 '+money(b.fund)+' 万，失业率 '+fmt(b.u,2)+'%，就业 '+fmt(b.employed)+' 人，货运 '+fmt(b.cargo)+' 万吨。</p>'+
    '<p class="note">本次试算　余额 '+money(r.fund)+' 万，失业率 '+fmt(r.u,2)+'%，就业 '+fmt(r.employed)+' 人，货运 '+fmt(r.cargo)+' 万吨。</p>'
  }
  const expanded=$('ledger').querySelector('details')?.open;
  view+='<details'+(expanded?' open':'')+'><summary>核对 '+r.year+' 年收支明细 · 万元</summary>'+
   entry('税收、转移收入与社保缴费',money(r.income))+
   entry('公共服务与采购','−'+money(r.serviceCost))+entry('公共工程','−'+money(r.works))+
   entry('失业保障','−'+money(r.insurance))+entry('利息',r.interest?'−'+money(r.interest):'0.00')+
   entry('一般预算收支差额',delta(r.core,2))+entry('其他净变动',delta(r.other,2))+
   entry('全年财政余额变化',delta(r.change,2))+
   '<p>专项已分列在公共服务、公共工程和失业保障中，不重复扣除。其他净变动包括一次性决策、助学支出、公股收入和债务处置等。分项取整可能产生尾差。</p></details>';
  $('ledger').innerHTML=view
 }
 function select(index){
  at=Math.min(37,Math.max(paired?11:0,index));
  const r=data.rows[at],b=compare.rows[at],v=r.vote,q=r.policy,cx=x(at);
  const items=[];
  let svg=line(cx,23,cx,plot.at(-1).cy+27,'#c78828','stroke-width="1.7"');
  for(const {key,title,unit,d,cy,y} of plot){
   const value=fmt(r[key],d);
   if(paired){
    svg+=pairMarker(cx,{key,d,cy,y},r,b);
    items.push(title+'港湾党 '+value+unit+'，新航党 '+fmt(b[key],d)+unit);
    continue
   }
   items.push(title+value+unit);
   svg+=label(5,cy+7,value,'number');
   if($('overlay').checked&&b[key]!==r[key])svg+='<circle cx="'+cx+'" cy="'+y(b[key])+'" r="3" fill="#fffdf6" stroke="#7d8587"/>';
   svg+='<circle cx="'+cx+'" cy="'+y(r[key])+'" r="4" fill="#ffdb83" stroke="#163541" stroke-width="1.8"/>';
  }
  $('cursor').innerHTML=svg;
  viz.setAttribute('aria-valuenow',r.year);
  viz.setAttribute('aria-valuetext',r.year+' 年，'+items.join('，'));
  $('prev').disabled=at===(paired?11:0);$('next').disabled=at===37;
  $('year').textContent=r.year+' 年';
  $('readout').hidden=!paired;
  if(paired){
   $('holder').textContent=at===11?'两党共同起点':gaps?'港湾党减新航党':'两党连续执政';
   $('holder').style.color='';$('ledger').hidden=true;$('detail').hidden=true;
   compareYear(r,b);return
  }
  $('holder').textContent=r.party==null?'原规则 · 无后续党派记录':names[r.party]+'执政';
  $('holder').style.color=r.party==null?'':col(r.party);
  for(const el of $('ballots').children)el.setAttribute('aria-current',Number(el.dataset.idx)===at);
  $('ledger').hidden=group!==fiscal;
  if(group===fiscal)accounts(r,b,q);
  let lines=[];
  if(v){
   lines.push('年末开票，港湾党 '+v.a+' 票，新航党 '+(101-v.a)+' 票。<b>'+names[v.winner]+(v.inc===v.winner?'连任':'将于 '+(r.year+1)+' 年接任')+'。</b>');
   if(v.original)lines.push('当晚兑现承诺，'+(v.winner===0?'市政订单增加 '+v.jobs+' 个岗位。':'港企获得 '+v.grant+' 万元补助，年运力增加 '+v.cap+' 万吨。')+(v.limited?'这次拨款受财政限制。':''));
   else lines.push('与 '+v.from+' 年相比，失业率 '+delta(v.unemployment,2)+' 个百分点，货运量 '+delta(v.cargo)+' 万吨。'+v.switched+' 户改变了投票。');
  }
  if(q&&group!==fiscal)lines.push('专项支出 '+fmt(q.limit,2)+' 万元，其中动用结余 '+fmt(q.spent,2)+' 万元。'+(q.party===0?'购买 '+q.posts+' 个社区岗位'+(q.relief?'，加发失业金 '+fmt(q.relief,2)+' 万元':'')+'。':
   (q.slots?'次年新增运力 '+q.slots+' 万吨，':'未扩建泊位，')+'招揽货源和往年接驳项目带来 '+(q.outreach+q.linked)+' 万吨潜在订单。'));
  if(q?.long)lines.push('一般工程款中，实训投入 '+fmt(q.school)+' 万元，货运枢纽投入 '+fmt(q.freight)+' 万元。往年投资在本年支持 '+fmt(q.retained)+' 人转岗就业，带来 '+q.orders+' 万吨潜在订单。');
  if(data.reorg===r.year)lines.push('港企重整，原股东的股份清零。');
  if(r.year===2038)lines.push('年末股权安排确定后，周家持股 '+fmt(r.share,2)+'%，员工持股 '+fmt(r.emp,2)+'%。');
  if(!lines.length&&group!==fiscal)lines.push(at===0?'从 2027 年开始，拖动图表或用左右箭头逐年查看。':'全市就业 '+fmt(r.employed)+' 人，港企有 '+fmt(r.jobs)+' 个岗位，货运量 '+fmt(r.cargo)+' 万吨。');
  if(group!==fiscal&&$('overlay').checked&&plot.some(t=>r[t.key]!==b[t.key]))lines.push(compareName+'同期　'+plot.map(t=>t.title+' '+fmt(b[t.key],t.d)+t.unit).join(' · '));
  $('detail').hidden=!lines.length;
  $('detail').innerHTML=lines.map(s=>'<p>'+s+'</p>').join('')
 }
 function summary(){
  const last=data.rows.at(-1),old=compare.rows.at(-1);
  $('results').innerHTML=group.map(([k,t,u,d])=>{
   const diff=difference(last[k],old[k],d);
   return '<div><span>'+t+'</span><b>'+fmt(last[k],d)+u+'</b><small>'+(diff?delta(diff,d)+(u==='%'?' 个百分点':u):'持平')+'</small></div>'
  }).join('')+'<p class="fine">末列为相对'+compareName+'的变化。'+(data.reorg?'港企于 '+data.reorg+' 年重整。':'港企未重整。')+'</p>'
 }
 function render(first=false){
  const mode=$('mode').value,staff=Number($('staff').value);
  const budget=$('rule').value;
  paired=mode==='pair';
  for(const id of ['overlayBox','elections','legend'])$(id).hidden=paired;
  for(const id of ['pairLegend','scores','style'])$(id).hidden=!paired;
  $('pairButton').textContent=paired?'返回年表':'两党对照';
  $('pairButton').setAttribute('aria-pressed',paired);
  viz.setAttribute('aria-valuemin',paired?2038:2027);
  if(paired){
   data=session.run('harbor',staff,budget);compare=session.run('sail',staff,budget);
   $('rule').disabled=false;
   $('intro').textContent='从同一个 2038 年末出发，分别由两党连续执政 26 年。两条路径使用相同的外部行情，暂停选举。';
   if(first||at<11)at=focusYear>=2038&&focusYear<=2064&&Number.isInteger(focusYear)?focusYear-2027:23;
   $('pairLegend').lastElementChild.textContent=gaps?'港湾党减新航党':'同一开局 · 同一行情';
   $('pairLegend').classList.toggle('gapMode',gaps);
   pairSummary();plotLines();return
  }
  returnMode=mode;
  $('rule').disabled=mode==='base';
  $('against').options[0].disabled=mode==='base'||budget!=='long';
  $('against').options[1].disabled=mode==='base'||budget==='fixed';
  if($('against').selectedOptions[0].disabled)$('against').value=mode==='base'||budget==='fixed'?'base':'fixed';
  data=session.run(mode,staff,budget);
  const old=$('against').value;
  compare=old==='base'?session.base:session.run(mode,staff,old);
  compareName=old==='fixed'?'旧预算':old==='flex'?'仅动用结余':'原局';
  const count=data.rows.filter(r=>r.policy&&r.vote&&r.vote.inc!==r.vote.winner).length;
  $('intro').textContent=(staff===session.original?'保留原局前十二年的决定。':'只改动了 2038 年的员工持股决定。')+
   (mode==='auto'?'从 2039 年起试算，点选年份查看当年政策和开票结果。':mode==='base'?'2038 年后不再选举，也不追加两党专项支出。':'从 2039 年起固定由'+names[+(mode==='sail')]+'执政，暂停选举。');
  $('tally').textContent=mode==='auto'?'虚线以下为六届试算，共发生 '+count+' 次政党轮替。年末获胜的政党次年执政。':'只列原局三次选举。试算没有新增选票。';
  $('ballots').innerHTML=data.rows.map(({year,vote:v},i)=>v?
   '<button class="race'+(i===15?' division':'')+'" data-idx="'+i+'" aria-label="'+year+' 年，港湾党 '+v.a+' 票，新航党 '+(101-v.a)+' 票"><span>'+year+'</span><span class="score"><b style="color:'+colors[0]+'">'+v.a+'</b><i style="--a:'+(v.a*100/101)+'%"></i><b style="color:'+colors[1]+'">'+(101-v.a)+'</b></span><em style="color:'+colors[v.winner]+'">'+(v.inc!==v.winner?'轮替':'连任')+'</em></button>':'').join('');
  if(first){const i=data.rows.findIndex(r=>r.policy&&r.vote&&r.vote.inc!==r.vote.winner);at=i<0?23:i}
  if(first&&focusYear>=2027&&focusYear<=2064&&Number.isInteger(focusYear))at=focusYear-2027;
  summary();plotLines()
 }
 function onChange(){
  try{render();$('error').hidden=true}catch(e){$('error').textContent='本局不能独立更换这次决定，请还原试算。';$('error').hidden=false}
 }
 function reset(){
  const budgetLink=query.get('view')==='budget';
  $('rule').value=budgetLink?'flex':'long';$('against').value=budgetLink?'fixed':'flex';
  gaps=false;returnMode='auto';$('levels').setAttribute('aria-pressed','true');$('gaps').setAttribute('aria-pressed','false');
  $('staff').value=String(session.original);$('mode').value=query.get('view')==='compare'?'pair':'auto';$('overlay').checked=true;$('error').hidden=true;render(true)
 }
 function openCode(value,save=false){
  try{
   const code=value.toUpperCase().trim();
   if(!/^BX27-[0-9A-Z]{1,8}-[A-Z-]{15,55}$/.test(code))throw Error('format');
   const game=Ledger28.load(code);
   if(game.code!==code)throw Error('canonical');
   session=game;
   $('seed').textContent=code.split('-').slice(0,2).join(' · ');
   Array.from($('staff').options).forEach((el,i)=>el.textContent=options[i]+(i===session.original?'（原选）':''));
   $('all').hidden=false;$('code').value=code;$('load').hidden=true;
   reset();
   if(save)history.replaceState(null,'',location.pathname+'#'+code);
  }catch(e){
   $('error').textContent='没有读出这一局。请粘贴完整的 BX27 复盘码，或选一局示例。';$('error').hidden=false;$('load').hidden=false;
  }
  $('waiting').hidden=true
 }
 $('switch').onclick=()=>{$('load').hidden=!$('load').hidden;if(!$('load').hidden){$('code').focus();$('code').select()}};
 $('load').onsubmit=e=>{e.preventDefault();openCode($('code').value,true)};
 Ledger28.presets.forEach(([name,code])=>{
  const btn=document.createElement('button');btn.type='button';btn.textContent=name;btn.onclick=()=>openCode(code,true);$('codes').append(btn)
 });
 $('reset').onclick=reset;
 $('mode').onchange=$('staff').onchange=onChange;
 $('overlay').onchange=plotLines;
 $('rule').onchange=()=>{$('against').value=({long:'flex',flex:'fixed',fixed:'base'})[$('rule').value];onChange()};
 $('pairButton').onclick=()=>{$('mode').value=paired?returnMode:'pair';onChange()};
 for(const id of ['levels','gaps'])$(id).onclick=()=>{
  gaps=id==='gaps';$('levels').setAttribute('aria-pressed',!gaps);$('gaps').setAttribute('aria-pressed',gaps);onChange()
 };
 $('against').onchange=()=>{$('overlay').checked=true;onChange()};
 const groups={city,life,port,fiscal};
 function show(id){
  group=groups[id];
  for(const key of Object.keys(groups))$(key).setAttribute('aria-pressed',id===key);
  if(data){if(!paired)summary();plotLines()}
 }
 for(const id of Object.keys(groups))$(id).onclick=()=>show(id);
 if(query.get('view')==='budget')show('fiscal');
 $('ballots').onclick=e=>{
  const item=e.target.closest('button');
  if(item){select(+item.dataset.idx);if(window.innerWidth<=940)document.querySelector('.navigate').scrollIntoView({block:'center'})}
 };
 $('prev').onclick=()=>select(at-1);$('next').onclick=()=>select(at+1);
 viz.onkeydown=e=>{
  const to={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:37}[e.key];
  if(typeof to==='number'){e.preventDefault();select(to)}
 };
 function point(e){
  const k=Math.floor((e.clientX-viz.getBoundingClientRect().left-left)/step)+(paired?11:0);
  if(k!==at)select(k)
 }
 viz.onpointerdown=e=>{if(e.button===0){drag=true;viz.setPointerCapture(e.pointerId);point(e)}};
 viz.onpointermove=e=>{if(drag)point(e)};
 viz.onpointerup=viz.onlostpointercapture=viz.onpointercancel=()=>{drag=false};
 function readHash(){openCode(location.hash.slice(1)||Ledger28.presets[0][1])}
 window.addEventListener('hashchange',readHash);
 readHash();
 let width=viz.clientWidth;
 new ResizeObserver(()=>{if(width!==viz.clientWidth){width=viz.clientWidth;plotLines()}}).observe(viz)
})();
