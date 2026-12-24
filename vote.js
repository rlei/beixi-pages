'use strict';
const judge=(s,t)=>[
 [['港湾党连任',s.party===0],['岗位至少 950 个',s.jobs>=950],['市政府没有欠债',s.fund>=0]],
 [['买下自住房',s.house==='自住房'],['留下 3 万应急金',s.cash>=3],s.edition===7&&s.flow?.repay>0?['不靠透支还清周转款',s.loan===0&&s.cash>=0&&!s.lin?.claim]:['还清周转款',s.loan===0&&!s.lin?.claim]],
 [['周家持股超过 50%',s.share>50],['港企现金至少 600 万',s.bank>=600],['结清到期债务',s.debt===0]]
][t];
const ballot=(s,t)=>{
 if(s.edition>=3)return election3(s,t);
 const sizes=[[10,79,10],[10,80,9],[9,80,10]][t];
 const ip=s.party? -1:1;
 const trust=(s.jobs-970)*.047+(s.cap-110-t*13)*.21+(s.fund-500+t*165)*.006-5.3-t*2.35;
 const frac=[.34+ip*((s.bank-560)*.00018+(s.cap-105-15*t)*.002),.50+ip*trust/80,.69+ip*((s.jobs-970)*.0011+(s.union?.08:0)+(s.cash-5)*.003)];
 const counts=frac.map((f,i)=>Math.max(1,Math.min(sizes[i]-1,Math.round(sizes[i]*f))));
 const total=counts.reduce((a,b)=>a+b,0);
 const pay=Math.min(2,s.loan);
 const tickets=[
 {title:'港湾党',slogan:'用市政订单保就业',desc:'市政府拿出 260 万购买社区服务，增加 60 个长期岗位。林家得到 2 万补贴。'+(pay?'其中 '+pay+' 万直接还周转款。':''),d:{fund:-260,jobs:60,cash:2-pay,...(pay?{loan:-pay}:{})}},
 {title:'新航党',slogan:'为港口减税，换取扩建',desc:'市政府退还 180 万企业税款，港企现金增加 180 万。作为交换，企业开放备用泊位，年运力增加 8 万吨。',d:{fund:-180,cap:8,bank:180}}
 ];
 return {counts,sizes,total,tickets};
};
const elect=(s,t,p)=>{
 let b=ballot(s,t),a=b.total+Number(p===0),winner=a===50?1-s.party:Number(a<50);
 let group=b.counts.slice();if(p===0)group[[1,2,0][t]]++;
 let v=withDelta(s,b.tickets[winner].d);v.party=winner;
 let result={group,choice:p,a,winner,inc:s.party,check:judge(v,t),pivot:b.total===50-s.party};
 if(s.edition>=3)result.before=standing(s);
 return {...v,votes:[...s.votes,result]};
};
const explain=(s,t)=>[
 '你是港湾党市长沈岚。四年里，每年拍板一件事。任期结束，全市 100 人投票。账本、法案和选举结果都会带到下一届。',
 '你离开市政厅，成了林川。'+(s.auto===0?'当年你批准了自动化改造。现在，你成了被裁掉的理货员之一。':'你当年的决定让自己保住了理货员的工作。')+'上一届的土地决定把买房首付定在了 '+s.price+' 万。'+(s.training?'免费技校还留着你的名额。':s.apprentice?'当年留下的学徒资格可以用上。':'如果想学维修，现在得自己交学费。'),
 '你接过周家的公章，成了周砚。'+(s.union?'林川签的集体合同规定，外包要多付 240 万。':'没有集体合同，你有权直接把岗位外包。')+(s.coop?'工友们的维修合作社也在等你的订单。':'当年那间修理铺没开起来，本地少了一个合作伙伴。')+'接手时，公司账上'+(s.bank<0?'已透支 '+(-s.bank):'还有 '+s.bank)+' 万。'
][t];
