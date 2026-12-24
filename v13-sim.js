'use strict';
// A single 2041 snapshot per run. Worker and sliced main-thread fallback use identical draws.
function task13(h,id,year,emit,offset=0,size=0){
 const n=size||(id?1000:10000),a={emp16:0,round16:0,business:{none:0,shop:0,closed:0,failed:0,sold:0,operating:0,merged:0,exited:0},civil:0,arts:0,stars:0,sports:0,cohorts15:[[0,0],[0,0],[0,0]],credentials:Array.from({length:3},()=>[0,0,0,0,0]),jobs15:Array.from({length:3},()=>[0,0,0,0,0,0,0,0]),yes:0,no:0,ay:0,an:0,sold10:0,bought10:0,keep10:0,ranks:Array.from({length:3},()=>[0,0,0]),cost10:Array.from({length:3},()=>[0,0,0]),ever:0};
 for(const k of ['may','lin','zhou','win','both','all61','city','lBust','zBust','major','firm','loss','uni','lr','zr','bankFail','municipal','restored','receivership','drop'])a[k]=0;
 let i=0;
 return function tick(chunk=16){
  for(const end=Math.min(n,i+chunk);i<end;i++){
   if(id){
    for(const accept of [true,false]){
     const f=h.settle(h.seed,true,{replay:{id,year,accept,future:900000+i}}).r.district.homes[id-1].years.at(-1);
     a[accept?'yes':'no']+=+f.stable;a[accept?'ay':'an']+=f.net
    }
    continue
   }
   const {row,r}=h.settle(500000+offset+i,false,{aggregate:true}),u=r.youth;
   for(const k of ['may','lin','zhou','win','both','all61','city','lBust','zBust','major','firm','loss','uni'])a[k]+=row[k];
   for(const k of ['lr','zr','bankFail','municipal','restored','receivership','drop'])a[k]+=r[k];
   a.ever+=r.district.ever;a.sold10+=r.lsale;a.bought10+=+!!u.rebuy;a.keep10+=+(!!u.rebuy&&u.owned);
   a.business[r.end12.ventureState]++;a.emp16+=+(row.emp61>=4);a.round16+=+(r.end12.rounds>0);
   a.civil+=u.civil;a.arts+=u.arts;a.stars+=u.stars;a.sports+=u.sports;
   if(h.version>=15)merge15(a.credentials,u.credentials);
   if(u.arts)a.cohorts15[u.group15][u.sports]++;
   for(const c of u.children.slice(0,3)){
    const dst=a.jobs15[c.j];dst[0]+=+(c.role>=9&&c.role<12);dst[1]+=+(c.arts===12||c.arts===13);dst[2]+=+(c.arts===14);if(c.role>=18)dst[3+c.role-18]++;
    a.ranks[c.j][c.to<=20?0:c.to<=81?1:2]++;
    const v=a.cost10[c.j];v[0]+=+(c.degree>=2);v[1]+=+!!c.started;v[2]+=c.capCover
   }
  }
  emit({n,j:i,sums:a});return i<n
 }
}
function businessReport15(h,a,n){
 if(!h.z.row.coop)return h.goals[1]===3?'<p>林川没有入股维修合作社。这一万次都从同一个 2041 年开始，之后他没有另开公司的机会。</p>':'';
 const words={shop:'维修店仍营业，未另开公司',closed:'维修店停业，未另开公司',operating:'另开的公司仍在经营',failed:'公司倒闭',sold:h.version>=15?'为还债卖掉创业公司股份':'为还债变卖公司资产',merged:'被收购，仍持有港企股份',exited:'被收购，已不再持股'};
 return '<details class="business15"><summary>林川和工友的生意后来怎么样了？</summary>'+table6(['2061 年的结果','占全部推演'],Object.entries(words).map(([k,label])=>[label,a.business[k]?pct82(a.business[k],n):'未出现']))+'<p class="footnote">开过公司又倒闭，和从未开过公司分开统计。公司还在经营，也要看估值是否达到 12 万元。</p></details>'
}
function results13(h,a,n){
 const pct=k=>pct82(a[k],n);
 return '<h3>同一个 2041 年，一万种未来</h3>'+table6(['2061 年','达成比例'],[...h.goals.map((g,t)=>[titles13[t]+' · '+BX13.goalNames(h.version)[t][g],pct(['may','lin','zhou'][t])]),['三人都达标',pct('all61')],['北汐达标',pct('city')],['三方共赢',pct('win')],...(h.z.row.win41?[['两次都共赢',pct('both')]]:[])])+
 '<p class="footnote">保留这局的选择和前十二年，只改变其后二十年的际遇。三人都达标、北汐也达标，才算共赢。'+(h.goals[0]===0?'连任早在 2033 年就有了结果。':'')+'</p>'+
 table6(['2030 至 2061','林家','周家'],[['曾办破产',pct('lBust'),pct('zBust')],['破产后恢复生活',pct82(a.lr,a.lBust),pct82(a.zr,a.zBust)]])+
 '<p class="footnote">恢复比例只在曾破产的家庭中计算。</p>'+businessReport15(h,a,n)+numbers10(a,n)+(h.version>=15?careers15(a,n):'')+table6(['这座城市','占比'],[...(h.version===16?[['员工持股至少 4%',pct('emp16')],['林家创业公司获得融资',pct('round16')]]:[]),[h.version===16?'林家换股后持有港企至少 '+BX13.core.MAJOR_SHARE16+'%，且价值至少 100 万元':'林家成为大股东',pct('major')],['周家失去企业且家产不足一套房',pct('drop')],['港企重整',pct('firm')],['市债违约',pct('municipal')],['2061 年仍在托管',pct('receivership')],['银行倒闭',pct('bankFail')]])+'<p>其余 98 户街坊中，平均有 '+(a.ever/n).toFixed(1)+' 户办过破产。</p>'
}
// Workers own disjoint, consecutive blocks. Counts are integers and merge in any order.
function merge15(t,s){
 if(!t)return s;
 for(const k in s){
  if(typeof s[k]==='number')t[k]+=s[k];
  else merge15(t[k],s[k])
 }
 return t;
}
const recent15=new Map();
function careers15(a,n){
 const pct=(hits,total)=>hits?hits*100/total<.01?'低于 0.01%':pct82(hits,total):'本次未出现';
 const groupNames=['后 20 户','中间 61 户','前 20 户'];
 const professional=(row,d)=>[pct(row[1],d),pct(row[3],d)];
 const cohort=(rows,f)=>groupNames.map((name,i)=>[name,...f(rows[i],n*(i===1?61:20))]);
 const sum=a.credentials.reduce((s,v)=>v.map((q,i)=>s[i]+q),[0,0,0,0,0]);
 return '<h3>孩子们 24 岁时的职业</h3>'+table6(['家庭','公共部门','文艺','体育'],names6.map((name,j)=>[name,...a.jobs15[j].slice(0,3).map(k=>pct(k,n))]).concat([['全城',pct(a.civil,n*101),pct(a.arts-a.sports,n*101),pct(a.sports,n*101)]]))+
 '<p class="footnote">全城每次统计 101 个孩子。共 '+a.arts.toLocaleString('zh-CN')+' 人从事文体工作，其中 '+a.stars+' 人成为高收入的歌手、画家或球星。</p>'+
 table6(['家庭','执业律师','住院医师'],names6.map((name,j)=>[name,...professional(a.jobs15[j].slice(3),n)]).concat([['全城',...professional(sum,n*101)]]))+
 '<p class="footnote">全城另有 '+pct(sum[0],n*101)+' 的孩子在律所实习，'+pct(sum[2],n*101)+' 在医院接受培训，'+pct(sum[4],n*101)+' 在读医学研究生。这些人单独统计。</p>'+
 '<details><summary>家境对职业选择有多大影响？</summary>'+
 '<p>按孩子 18 岁时全家净资产分组，比例按组内所有孩子计算。</p>'+
 table6(['家境','从事文艺','从事体育'],cohort(a.cohorts15,(row,d)=>row.map(v=>pct(v,d))))+
 table6(['家境','执业律师','住院医师'],cohort(a.credentials,professional))+
 '<p>读法律或医学，除大学学费外还要支付专业课程和生活费。毕业后要先实习或参加住院医师培训。家里有钱补贴，孩子更能熬过这段收入低的日子。通过执业考核后才算进入职业。</p></details>'+
 '<details><summary>这些职业怎么选？</summary><p>市政府和中学招大学毕业生。报考社区民警至少要读完职校，还得通过招录和培训。市财政吃紧时，招的人会少一些。</p><p>音乐课和画材要花钱，家境对文艺工作的影响更大。靠校队和社区球场起步的孩子，受家里积蓄的影响小一些。市里削减公共服务时，这条路也会变窄。</p>'+
 '<p>北汐每届 101 个孩子中，最多 1 人入行。多数人的年收入不到 5 万元。入行后有 0.5% 的机会成名，家庭财富不增加成名概率。</p><p class="footnote">人数上限参考国家统计局第五次全国经济普查的行业就业占比。收入和成名机会由游戏设定。</p></details>'
}
function start13(ctx,id,year){
 stop82(ctx);
 const el=ctx.box.querySelector(id?'.paired82':'.study82'),code=ctx.h.code;
 if(!id&&recent15.has(code)){el.innerHTML=results13(ctx.h,recent15.get(code),10000);return}
 const workers=[],job=ctx.run={el,restore:el.innerHTML,worker:{terminate(){workers.splice(0).forEach(w=>w.terminate())}}};
 el.innerHTML='<div class="busy82"><progress max="100" value="0"></progress><span>0%</span><button class="link" data-cancel82>停止</button></div>';
 const progress=el.querySelector('progress'),pct=el.querySelector('span');
 const update=({n,j,sums})=>{
  if(ctx.run!==job)return;
  if(!el.isConnected||ctx.box.closest('dialog:not([open])'))return stop82(ctx);
  if(j===n){
   job.worker.terminate();ctx.run=null;
   if(!id){
    if(recent15.size>=6)recent15.delete(recent15.keys().next().value);
    recent15.set(code,sums)
   }
   el.innerHTML=id?report82(id,sums,n):results13(ctx.h,sums,n);return
  }
  progress.value=100*j/n;pct.textContent=Math.floor(j*100/n)+'%';
 };
 function fallback(){
  if(ctx.run!==job||job.local)return;
  job.local=true;job.worker.terminate();
  const next=task13(ctx.h,id,year,update);
  function frame(){
   if(ctx.run!==job)return;
   try{
    const until=performance.now()+12;
    do{if(!next(1)||ctx.run!==job)return}while(performance.now()<until);
    job.timer=setTimeout(frame,0)
   }catch(e){stop82(ctx);el.insertAdjacentHTML('beforeend','<p>推演中断，可以重试。</p>')}
  }
  frame()
 }
 try{
  let cursor=0,finished=0,totals=null;
  const count=id?1:Math.max(1,Math.min(4,(navigator.hardwareConcurrency||3)-1));
  const assign=w=>{
   if(cursor>=10000)return;
   const size=Math.min(100,10000-cursor);
   w.postMessage({offset:cursor,size});cursor+=size
  };
  for(let k=0;k<count;k++){
   const w=new Worker('worker13.js?v=1602');workers.push(w);
   w.onmessage=e=>{
    if(ctx.run!==job||job.local)return;
    const packet=e.data;
    if(id)return update(packet);
    if(packet.ready)return assign(w);
    totals=merge15(totals,packet.sums);finished+=packet.j;
    update({n:10000,j:finished,sums:totals});
    if(ctx.run===job)assign(w)
   };
   w.onerror=e=>{e.preventDefault();fallback()};
   w.onmessageerror=fallback;
   w.postMessage({code,id,year})
  }
 }catch{fallback()}
}
