'use strict';
function prob4(v,n){return (Math.round(10000*v/n)/100).toFixed(2)+'%'}
function testDefinition4(){
 return '三方共赢要求三届任期目标全部完成，到 2041 年三家净资产均不低于开局，货运增长、岗位不少于 1,000、市政府没有欠债，工人家庭生活稳定。稳定指当年全年都有工作，工钱扣除日常开销后加当年市民分红能支付住房，留有 3 万应急金且没有周转款。租房也可以生活稳定。';
}
function study4(){
 const t=outcomes4,A=t.v3,B=t.v4;
 const row=(name,a,b,note='')=>'<tr><th>'+name+(note?'<small>'+note+'</small>':'')+'</th><td>'+a+'</td><td>'+b+'</td></tr>';
 const pair=(a,b,fields)=>fields.map(([name,k])=>row(name,prob4(a[k],a.N),prob4(b[k],b.N))).join('');
 const table=(title,body,a='第三版',b='第四版')=>'<div class="studyTable"><h3>'+title+'</h3><table><thead><tr><th>结果</th><th>'+a+'</th><th>'+b+'</th></tr></thead><tbody>'+body+'</tbody></table></div>';
 const notes={
  '有了钥匙，还得借钱过年':'买了房，手里的钱却不够还账。',
  '屋顶补好了，存折却见了底':'长租保住了住处，收支仍有缺口。',
  '码头没再叫林川上工':'手上没有透支，工作却丢了。',
  '船靠岸了，林川还在等电话':'只能按天接活，工时没有保障。',
  '一份合同，两次签名':'合作社接下港口长单，工友有活干。',
  '一张从邻港回家的车票':'在外地站稳脚跟，常年与家人分离。',
  '攒够首付时，申购已经结束':'如今有了当年的首付，错过了申购。',
  '租约还剩一年':'有稳定工作，仍没攒够当年的首付。',
  '同一扇门，四道身高刻痕':'有房、全年都有工作，也有应急金。',
  '门上有了名字，存折却薄了':'有住房权益，流动现金不足。'
 };
 const distribution=k=>Object.entries(t['v4'+k]).sort((a,b)=>b[1]-a[1]).map(([title,count])=>row(mayorView()?title.replace('林川','你的名字'):title,prob4(t['v3'+k][title],A.N),prob4(count,B.N),notes[title])).join('');
 const principles=[['生活稳定','W'],['周家达标','Z'],['城市健康增长','G'],['人口流失超过 5%','exit'],['市政府欠债','broke'],['三方共赢','strict']];
 const fixed='<div class="studyTable"><h3>只指定 2031 年的制度</h3><table><thead><tr><th>结果</th><th>低税</th><th>分红</th><th>公股</th></tr></thead><tbody>'+principles.map(([title,k])=>'<tr><th>'+title+'</th>'+[0,1,2].map(i=>'<td>'+prob4(t['fixed'+i][k],B.N)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const metric=[['市长达标','M'],['工人达标','L'],['周家达标','Z'],['三届全部达标','MLZ'],['三方共赢','strict'],['工人家庭生活稳定','W'],['工人家庭透支','over'],['城市健康增长','G'],['市政府欠债','broke'],['市长家净资产下降','mDown'],['工人家庭净资产下降','lDown'],['周家净资产下降','zDown']];
 const desc='<p>两版各跑 120,000 局。用同一组种子，在当年可选方案中等概率选，投票各半。第四版额外随机通过一项收益分配法。以下频率来自游戏模型，和真实玩家胜率、现实预测都有区别。</p>';
 const joint=table('三方与全城',pair(A,B,metric));
 const lens=table('同一批局，只改 2039 年订单',pair(t.v4Out,t.v4Team,[['工人家庭生活稳定','W'],['周家达标','Z'],['签下长约','renew'],['城市健康增长','G'],['人口流失超过 5%','exit']]),'外包','自建');
 const conflict=table('外包改自建，谁得益？',pair(t.v3Diff,t.v4Diff,[['工人现金升、周家财富降','split'],['两家都增加','winwin'],['两家都减少','bothdown'],['工人现金降、周家财富升','opposite']]));
 const cohort=table('第四版 · 工人生活稳定时',pair(t.v4Stable1,t.v4Stable0,[['市长首届达标','M'],['市长连续执政','mayor'],['周家达标','Z'],['城市健康增长','G']]),'稳定','不稳定');
 const read='<details><summary>看三条共赢路线与两种困局</summary><p>从样本中各选一局，点开会揭晓后续角色。共赢路线另用 12,000 个新种子检验，现金不够首付则申请周转款。结果取决于整套选择。</p>'+exampleList4()+'</details>';
 pop('北汐实验室 · 两版对照','<h2>12 万次不同的北汐</h2>'+desc+joint+'<p class="footnote">'+testDefinition4()+'城市健康增长指货运增长、岗位未减且市政府没有欠债。</p>'+
 '<details open><summary>查看十种家庭结局和五种城市结局</summary>'+table('家庭结局',distribution('Story'))+'<p>每局只计一个主标题，先判透支，再判就业、合作社、外出及住房。标题相同的家庭也可能有不同的资产和收入。</p>'+table('城市结局',distribution('City'))+'<p>标题之外，第四版有 '+prob4(B.empty,B.N)+' 的城市实运量增长，人口却流失超过 5%。</p></details>'+
 fixed+'<p class="footnote">三项制度各跑 12 万局，其余使用相同随机数。资格变化时，可选方案也会改变。公股是公共资产，市财政余额只算现金。周家目标要求绝对控股。</p>'+cohort+'<p class="footnote">按终局分组，仅描述关联。</p>'+lens+conflict+'<p class="footnote">其余为至少一方持平。配对只换招标方案，保留玩家的其他选择和选票，重新计算经济和市民投票。两版家庭估值方式有变化，跨版对照包含规则和估值的共同影响。</p>'+read,true);
}
function exampleList4(){
 return cases4.map(c=>'<button class="historyLine" data-sample="'+c.example+'"><b>'+({win0:'投资优先 · 共赢',win1:'市民分红 · 共赢',win2:'公共持股 · 共赢',loss:'三户的净资产都缩水',hollow:'港口更忙，人却在离开'})[c.name]+'</b><span>'+(c.N?'换一批行情后，共赢率 '+prob4(c.strict,c.N):'点开查看十二年账本')+'</span><small>'+c.example+'</small></button>').join('');
}
function help4(){
 pop('一人一票 · 第四版','<h2>三个身份，同一座城</h2><p>先做四年市长，再做四年码头工人，最后接管港企。每年选一个方案，2031 年还要先表决一项长期法律。三次换届都只有一票，平票由在野党上台。</p><h3>怎样看懂每年的变化？</h3><p>决定前给出估计范围，表决后显示实绩。市场景气、工程进度、家庭能否排上班分别抽取。点「逐年收支」查看消费、地价、人口和货运怎样影响下一年。民调可以展开追溯加减分原因。</p><h3>不同分配法有什么后果？</h3>'+laws.map(l=>'<p><b>'+l.name+'</b>　'+l.text+'</p>').join('')+'<h3>谁承担得起下一次失误？</h3><p>财政透支会缩减服务，港企缺钱可能被迫让股。家庭透支会增加求职难度，2038 年起还会被收取利息。房价变化也会影响买房家庭的净资产。</p><p>'+testDefinition4()+'</p><p>「改写历史」保留原局行情，可从任意一届重试。重新开局会换一组行情。复盘码仅在本浏览器保存，换设备请先复制。</p><button class="plain stretch" data-study>查看两版随机推演</button>'+continueButton('回到游戏'));
}
function onCityClick(event){
 const target=event.target;
 if(target.closest('[data-economy]'))pop('北汐市 · 逐年收支',ledgerCity4(s,log),true);
 const study=target.closest('[data-study]');
 if(study)Number(study.dataset.study)>=5?study5(study.dataset.study==='6'):study4();
 const sample=target.closest('[data-sample]');
 if(sample)replayView(sample.dataset.sample);
}
document.addEventListener('click',onCityClick);
function occurrence5(h,p){
 const t=study5data.stats;
 return '<div class="occurrence">第五版连续决策样本中，同名家庭结局占 '+prob4(t.planStory[story3(h).title],t.plan.N)+'，同类城市结局占 '+prob4(t.planCity[p.verdict],t.plan.N)+'。<button class="link" data-study="5">查看推演</button></div>';
}
function exampleList5(){
 const a=study5data.cases;
 return [['win0','投资优先 · 共赢'],['win1','市民分红 · 共赢'],['win2','公共持股 · 共赢'],['loss','三户净资产都缩水'],['hollow','船更多，人却更少']].map(([key,title])=>'<button class="historyLine" data-sample="'+a[key].code+'"><b>'+title+'</b><small>'+a[key].code+'</small></button>').join('');
}
function study5(firstTwelve=false){
 const t=study5data.stats;
 const display=(title,headers,rows)=>'<div class="studyTable"><h3>'+title+'</h3><table><thead><tr><th>结果</th>'+headers.map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([k,...v])=>'<tr><th>'+k+'</th>'+v.map(a=>'<td>'+a+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const paired=(heading,items)=>display(heading,['随机','连续'],items.map(([name,key])=>[name,prob4(t.random[key],t.random.N),prob4(t.plan[key],t.plan.N)]));
 const distribution=(name,key)=>display(name,['随机','连续'],Object.keys(t['plan'+key]).sort((a,b)=>t['plan'+key][b]-t['plan'+key][a]).map(k=>[mayorView()?k.replace('林川','工人'):k,prob4(t['random'+key][k]||0,t.random.N),prob4(t['plan'+key][k],t.plan.N)]));
 const policy=(name,group,items)=>display(name,['低税','分红','公股'],items.map(([text,k])=>[text,...[0,1,2].map(i=>{const r=t[group+i];return ['paid','asset'].includes(k)?cent(r[k]/r.N)+' 万':prob4(r[k],r.N)})]));
 pop(firstTwelve?'北汐实验室 · 前十二年':'北汐实验室 · 第五版','<h2>同样的行情，不同的打算</h2><p>用 4 万组行情，各试三项法案。两种玩法各跑 12 万局。随机组在可用选项里等概率选择。连续组会考虑现金和资格，偏好住房、当届目标、保岗或自动化，有一成机会偏离首选。</p><p class="footnote">这是虚构模型的样本频率。没有采集玩家的存档或真实胜率。</p>'+
 paired('三届考核与终局',[['市长达标','M'],['工人达标','L'],['周家达标','Z'],['三届全部达标','all'],['三方共赢','strict'],['家庭生活稳定','W'],['验收前已有 165 万吨','pass'],['最终签长约','renew'],['市政府欠债','broke'],['城市健康增长','G']])+
 '<p class="footnote">'+testDefinition4()+'城市健康增长要求实运量高于开局、岗位至少 1,000、市政府没有欠债。</p>'+
 '<details><summary>十种家庭结局与五种城市结局</summary>'+distribution('家庭结局','Story')+distribution('城市结局','City')+'</details>'+
 policy('连续决策 · 2041 年','plan',[['生活稳定','W'],['三方共赢','strict'],['城市健康增长','G'],['户均累计分红','paid']])+
 (firstTwelve?'<p>第六版沿用第五版前十二年的经济规则。两项新增家庭决定从 2042 年起执行，读完本局来信再推演。</p>':'<details><summary>二十年后的制度差异</summary>'+policy('连续决策 · 2061 年','after',[['后期户均分红','paid'],['公股平均估值','asset'],['动用公股救急','sold'],['工人家庭透支','over'],['工人子女进修','child'],['城市健康增长','G']])+'<p>每局只续推一次。分红只计后面二十年实际分给居民的部分，专户补助和剩余公股另计。两组世界相同，财务变化可能改变后续选择。</p></details>'+
 '<details><summary>看第五版的五个示例存档</summary>'+exampleList5()+'</details>')+continueButton('回到游戏'),true);
}
function help5(){
 pop('一人一票 · 第五版','<h2>三届任期，每人一票</h2><p>先当四年市长，再做四年码头工人，最后接管港企。每年选一个方案，2031 年还要表决一项长期法律。三次大选都只有一票，平票由在野党上台。</p><h3>两次验收</h3><p>2033 年要达到 124 万吨，2040 年要达到 165 万吨。只算验收当时的运力。用本年利润添置的设备，次年才能出力。仓位够大，还要有货可运。</p><h3>钱会流向谁？</h3>'+laws.map((l,i)=>'<p><b>'+l.name+'</b>　'+lawText({edition:5},i)+'</p>').join('')+
 '<h3>账本和选票</h3><p>做决定前给出估计，结算后能看到实际收支。展开民调查看原因。财政透支会缩减服务，港企缺钱可能让股。购房年供按签约报价锁定，长租每五年续签。</p><p>'+testDefinition4()+'</p><p>「改写历史」保留原局行情。重新开局会换一组行情。复盘码保存在本机，换设备前请复制。旧存档沿用原版规则。</p><button class="plain stretch" data-study="5">看第五版推演</button>'+continueButton('回到游戏'));
}
