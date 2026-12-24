'use strict';
// North inlet. A pixel raster in 2:1 projection. Cache the static city and a depth mask;
// only the harbour water, street traffic, trains, ferries and signals move between decisions.
const NorthInlet=(()=>{
 const W=800,H=448,N=W*H,R=Math.round,F=Math.floor,clamp=x=>Math.max(0,Math.min(1,x));
 const xy=(u,v,z=0)=>[R(386+2*(u-v)),R(32+u+v-z)],at=([u,v,z])=>xy(u,v,z);
 const hash=n=>{n=Math.imul(n^32745353,1597334677);n=Math.imul(n^(n>>>16),2246822519);return ((n^(n>>>13))>>>0)/4294967296};
 const cache=[new Map(),new Map()];
 function color(c,night){
  if(typeof c==='number')return c;
  const m=cache[+night];if(m.has(c))return m.get(c);
  const a=c.split('/'),v=parseInt(a[+night]||a[0],16);let r=v>>16,g=v>>8&255,b=v&255;
  if(night&&!a[1]){const k=(r+g+b)/3;r=F(.21*r+.035*k+4);g=F(.26*g+.062*k+10);b=F(.31*b+.135*k+25)}
  const out=(0xff000000|b<<16|g<<8|r)>>>0;m.set(c,out);return out;
 }
 const ink='243f51/0f1b33',deep='355468/1c3049',white='fff4d4',opal='cce7dc',
  light='ffe8a0/ffda7c',amber='ffcb62/ffb14f',red='d95636/ae4943',teal='137a79/235774';
 const roofs=[['ec8653','a43f36','ffbf79'],['47999a','215664','93c7b1'],['708499','384c63','bfccd0'],['e8c99a','ab8869','ffebc5'],['be5b40','7a3835','ffa264'],['86ada8','456775','c9dcd0']];
 const faces=[['fff0c8','d29b79'],['f3d9a8','bc896d'],['e4ebd6','88a6ae'],['fdcc90','ba795b'],['f1dad0','b49392'],['acd6d3','548697']];
 const boxColors=[['ed693a','ae382c','ffab67'],['107c85','165769','54bab5'],['f5c058','bd7631','ffdc83'],['40729b','244665','89b4c9'],['eee5c8','93acb2','ffffde'],['ad4940','713d41','e88962']];
 function build(d,night=false){
  const base=new Uint32Array(N),mask=new Int16Array(N),sea=new Uint8Array(N);
  let img=base,depth=-32000,moving=false,queue=[],serial=0;
  const C=c=>color(c,night);
  function rect(x,y,w,h,c){
   const f=C(c);x=R(x);y=R(y);const x0=Math.max(0,x),x1=Math.min(W,x+R(w)),y1=Math.min(H,y+R(h));
   if(x1<=x0)return;
   for(let j=Math.max(0,y);j<y1;j++){
    const a=j*W+x0,b=j*W+x1;
    if(moving){for(let i=a;i<b;i++)if(mask[i]<=depth)img[i]=f}
    else if(b-a<8){for(let i=a;i<b;i++){img[i]=f;mask[i]=depth}}
    else{img.fill(f,a,b);mask.fill(depth,a,b)}
   }
  }
  function line(a,b,c,w=1){
   const x=R(a[0]),y=R(a[1]),dx=R(b[0])-x,dy=R(b[1])-y,m=Math.max(Math.abs(dx),Math.abs(dy),1),f=C(c);
   for(let i=0;i<=m;i++){
    const X=x+R(dx*i/m),Y=y+R(dy*i/m);
    if(w>1){rect(X,Y,w,w,f);continue}
    const k=Y*W+X;if(X<0||X>=W||Y<0||Y>=H)continue;
    if(!moving||mask[k]<=depth){img[k]=f;if(!moving)mask[k]=depth}
   }
  }
  function poly(p,c){
   let lo=H,hi=0;const f=C(c);
   for(const a of p){if(a[1]<lo)lo=a[1];if(a[1]>hi)hi=a[1]}
   for(let y=Math.max(0,R(lo));y<Math.min(R(hi),H);y++){
    let left=W,right=-1;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
     const a=p[i],b=p[j];if((a[1]>y+.5)===(b[1]>y+.5))continue;
     const x=a[0]+(b[0]-a[0])*(y+.5-a[1])/(b[1]-a[1]);left=Math.min(left,x);right=Math.max(right,x);
    }
    rect(R(left),y,R(right)-R(left),1,f);
   }
  }
  function oval(x,y,w,h,c){const f=C(c);for(let i=-h;i<=h;i++){const a=R(w*Math.sqrt(1-i*i/(h+.15)**2));rect(x-a,y+i,2*a+1,1,f)}}
  const seg=(p,q,c,w)=>line(at(p),at(q),c,w);
  const shape=(p,c)=>poly(p.map(at),c);
  function flat(x,y,w,h,z,c){shape([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],c)}
  function box(x,y,w,h,z,height,l,r,top,trim){
   const k=z+height,a=xy(x,y+h,k),b=xy(x+w,y+h,k),e=xy(x+w,y,k),down=t=>[t[0],t[1]+height];
   poly([a,b,down(b),down(a)],l);poly([b,e,down(e),down(b)],r);
   flat(x,y,w,h,k,top);
   if(trim){line(a,b,trim);line(b,e,trim)}
  }
  function post(u,v,z,h,c,w=1){const [x,y]=xy(u,v,z);rect(x,y-h,w,h,c)}
  function add(u,v,fn){queue.push([u+v,serial++,fn])}
  function shade(u,v,w,h,k){
   shape([[u,v],[u+w,v],[u+w+k*.33,v-k*.31],[u+k*.33,v-k*.31]],'819781/22384d');
   shape([[u+w,v],[u+w,v+h],[u+w+k*.33,v+h-k*.31],[u+w+k*.33,v-k*.31]],'86928a/24374a');
  }
  // Refraction bands and reflected sun, kept separate from the street mask.
  const ocean=['64c7b8/275472','49b8b2/21516e','35a7ab/1b4668','26959f/183b5e','258797/153755','217c90/133051','25738a/122a4b','236781/0f2644'];
  for(let y=0;y<H;y++){
   const k=clamp((y-55)/400),n=F(k*7);
   rect(0,y,W,1,ocean[n]);
   for(let j=0;j<20;j++){const h=hash(y*750+j);rect(h*W,y,1+hash(j*14+y*123)*24,1,ocean[Math.min(7,n+(h<.6?1:0))])}
  }
  for(let i=0;i<1600;i++){
   const x=hash(i+55)*W,y=hash(i+555)*H,col=i%7?'68c6bd/255477':'bbe5cd/3a7289';
   rect(x,y,1+hash(i+215)*8,1,col);
  }
  // The headland, seawall and wharf.
  depth=-31000;
  function ground(u,v,w,h,c){
   flat(u,v,w+5,h+5,-6,'63ccbb/29516c');flat(u,v,w+2,h+2,-6,'a1dfc5/38657b');
   box(u,v,w,h,-7,7,'806f67','4a6066',c,'e9d8b2');
   seg([u+w,v,0],[u+w,v+h,0],'c3c6b1',2);seg([u,v+h,0],[u+w,v+h,0],'f8dfaf',2);
  }
  ground(-160,-200,280,403,'86ae72');
  ground(116,2,46,153,'bcae91');
  ground(118,166,19,19,'ddcba2');
  // Curving stone arm below the park, with a second low jetty for fishing boats.
  for(let i=0;i<36;i++){
   const u=27+i*1.52,v=205+Math.min(31,i*1.32),[x,y]=xy(u,v,-4);
   oval(x,y+3,19,10,'7bd4c8/265372');oval(x,y+2,17,9,'475e68');oval(x,y-1,15,7,'819390');
   for(let j=0;j<7;j++){
    const a=R(hash(i*17+j)*29)-16,b=R(hash(i*31+j)*9);
    oval(x+a,y+b-6,4,3,'515e64');oval(x+a-1,y+b-7,3,2,i%2?'9da495':'c4bd9f');
   }
  }
  for(let i=0;i<37;i++){
   const u=27+i*1.52,v=205+Math.min(31,i*1.32),[x,y]=xy(u,v);
   oval(x,y,7,3,'dec998');if(i%6===1){rect(x-5,y-7,1,6,deep);rect(x-6,y-8,3,2,d.q>.4?light:ink)}
  }
  for(const u of [57,70]){
   box(u,201,2,17,-4,4,'a38866',deep,'daae78');
   for(let j=0;j<5;j++)post(u+2,202+j*3,-5,7,'846d50',2);
  }
  for(let i=0;i<1+R(d.trade*3);i++){
   const u=53+13*F(i/2),v=206+i%2*8;
   box(u-1,v,2.4,6,-5,2,red,deep,white);box(u-.8,v+1,2,4,-3,1,teal,teal,teal);post(u,v+2,-3,9,ink);
  }
  for(let i=0;i<52;i++){
   const v=3+i*2.9,[x,y]=xy(162,v);rect(x-1,y+1,3,7,i%3?'405363':'815d48');
   if(!(i%3)){rect(x-6,y-3,4,3,ink);rect(x-6,y-4,4,1,amber)}
  }
  for(let i=0;i<185;i++){
   const v=4+hash(i+489)*145,u=165+hash(i*15)*11;
   const [x,y]=xy(u,v,-6);rect(x,y,1+hash(558+i)*9,1,i%4?'348a92/1a3b5b':'83d1bc/316589');
  }
  const linesU=[-78,-30,18,66,114],linesV=[-86,-38,10,58,106,154,198];
  for(const u of linesU)flat(u-6,-135,12,337,0,'dfd0ac');
  for(const v of linesV)flat(-144,v-6,264,12,0,'dfd0ac');
  const road='586e74/263446',mark='efdba4/697078';
  for(const u of linesU){flat(u-4,-135,8,337,0,road);for(let i=-135;i<199;i+=6)if(!linesV.some(v=>Math.abs(v-i)<7))seg([u,i],[u,i+3],mark)}
  for(const v of linesV){flat(-144,v-4,264,8,0,road);for(let i=-144;i<117;i+=6)if(!linesU.some(u=>Math.abs(u-i)<7))seg([i,v],[i+3,v],mark)}
  for(const u of linesU)for(const v of linesV){
   if(v>160||u< -40)continue;
   for(let t=-3;t<=3;t+=1.5){
    seg([u+t,v+5],[u+t,v+7],'f1e7c7');seg([u-5,v+t],[u-7,v+t],'f1e7c7');
    if(u<110)seg([u+5,v+t],[u+7,v+t],'f1e7c7');
   }
  }
  // Viaduct over the northern channel.
  for(let u=124;u<222;u+=14){box(u,-42,2,8,-9,9,'bca489','74848b','e9ddc0');seg([u,-33,-8],[u+4,-33,-8],'a5ded1',1)}
  box(119,-43,105,10,-3,3,'bfb89e','586978',road,'f4e5cf');
  for(let u=120;u<210;u+=5)seg([u,-38],[u+2,-38],mark);
  for(const v of [-43,-33])for(let u=121;u<195;u+=32){
   const height=26;
   add(u,v,()=>{post(u,v,0,height,ink,4);post(u,v,0,height,'dd6942',2);
    for(let i=-14;i<=14;i+=4)seg([u,v,height-1],[u+i,v,2],'ebd6b7');
    seg([u-16,v,1],[u+16,v,1],'ee8051',2);post(u,v,height,2,light,2)});
  }
  // Water pixels are the only places where crests are animated.
  for(let i=0;i<N;i++)sea[i]=+(mask[i]===-32000);
  function tree(u,v,k=0,size=1){
   const [x,y]=xy(u,v),r=R((4+hash(x*13+y)*4)*size);
   if(x<-12||x>W+12||y<0)return;
   oval(x+3,y,6,2,'6d8d69/233c45');
   add(u,v,()=>{
    const set=[['286259','41815a','84b755','bfd96d'],['285851','347361','57a472','99ce78'],['387258','74a449','a6c85b','d7e87a'],['a45336','d97939','f2ac45','ffd16a']][k];
    const a=y-r-3;
    rect(x-1,y-r,2,r+1,'514743');rect(x-1,y-4,1,3,'bb9060');
    oval(x,a,r,r,set[0]);oval(x-2,a-2,r-1,r-1,set[1]);oval(x-3,a-4,R(r*.77),R(r*.7),set[2]);
    for(let n=0;n<11;n++){const X=F(hash(x+n*4)*r*1.6)-r,Y=F(hash(y+n*8)*r)-r;rect(x+X,a+Y,2,2,n%2?set[2]:set[3])}
   });
  }
  function lamp(u,v,i){
   add(u,v,()=>{const [x,y]=xy(u,v);rect(x,y-11,1,11,ink);rect(x-1,y-2,3,2,deep);
    rect(x-2,y-12,5,2,deep);if(i%12<d.lights){if(night){oval(x,y-10,4,3,'443f49/655346');oval(x,y-10,2,2,'ce8141/ca7e42')}rect(x-1,y-11,3,2,light)}
   });
  }
  function person(u,v,k,z=0){
   const [x,y]=xy(u,v,z);rect(x-1,y,3,1,deep);rect(x,y-3,1,3,ink);
   rect(x-1,y-5,3,3,[red,'ffd163',teal,'4872ab','fff1cd','9a5855'][k%6]);rect(x,y-6,2,1,'f6c286');rect(x-1,y-7,3,1,k%4?ink:amber);
  }
  function flag(u,v,z,c){const [x,y]=xy(u,v,z);rect(x,y-14,1,14,ink);rect(x,y-14,8,4,c);rect(x+5,y-13,5,4,c);rect(x,y-14,5,1,light)}
  function tileRoof(u,v,w,h,z,p){
   const a=u-.9,b=v-.9,t=u+w+.9,m=v+h+.9,M=v+h/2,K=z+Math.min(9,h*.68);
   shape([[a,b,z],[t,b,z],[t,M,K],[a,M,K]],p[1]);
   shape([[a,m,z],[t,m,z],[t,M,K],[a,M,K]],p[0]);
   shape([[t,m,z],[t,b,z],[t,M,K]],p[1]);
   for(let j=a+1;j<t;j+=2)seg([j,m,z],[j,M,K],p[1]);
   seg([a,m,z],[t,m,z],p[2]);seg([a,M,K],[t,M,K],p[2],2);
   seg([t,M,K],[t,b,z],p[0]);seg([t,m,z],[t,M,K],p[0]);
  }
  function windows(u,v,w,h,f,rate,mode){
   for(let side=0;side<2;side++){
    const n=F((side?h:w)/3.2);
    for(let a=0;a<n;a++){
     const k=hash(R(u*881+v*93)+a*47+f*128+293*side),t=(a+.5)*((side?h:w)/n);
     const [x,y]=xy(u+(side?w:t),v+(side?t:h),f*9+7);
     const c=k<rate?(night?(k<.32?'ffe7a2/ffe7a2':'ffb45c/ffb45c'):(mode==='glass'?'346782':'32637a')):(night?'253b5a/172d4c':mode==='home'?'948974':'465d6a');
     rect(x-2,y,4,5,side?ink:'816f64');rect(x-2,y,3,4,c);
     if(!night&&k<rate){rect(x-2,y,2,1,'a2d4d7');rect(x-2,y+4,4,1,side?'c2c7af':'fff1d2')}
     if(mode==='home'&&k>rate&&!night)rect(x-2,y+2,4,1,'655e56');
    }
   }
  }
  function building(u,v,w,h,f=2,r=0,a=0,mode='home',rate=d.occ){
   const z=f*9,p=roofs[r],c=faces[a],flatRoof=['glass','clinic','bank','school','flat','apart','office'].includes(mode);
   shade(u,v,w,h,z*.6);
   add(u+w/2,v+h/2,()=>{
    box(u,v,w,h,0,z,c[0],c[1],p[0],p[2]);
    for(let i=0;i<f;i++){
     if(mode==='glass'||mode==='apart'||i%3===2){
      seg([u,v+h,i*9+1],[u+w,v+h,i*9+1],mode==='glass'?teal:'cbac90');
      seg([u+w,v+h,i*9+1],[u+w,v,i*9+1],mode==='glass'?deep:'879394');
     }
     windows(u,v,w,h,i,rate,mode);
    }
    post(u+w/2,v+h,0,7,deep,5);post(u+w/2,v+h,1,4,ink,3);
    if(!flatRoof)tileRoof(u,v,w,h,z,p);
    else{
     box(u-.55,v-.55,w+1.1,h+1.1,z,2,p[0],p[1],p[2],white);
     flat(u+.5,v+.5,w-1,h-1,z+2,p[0]);flat(u+1,v+1,w-2,h-2,z+2,mode==='glass'?p[1]:'c4c0ac');
     box(u+1,v+1,Math.min(6,w*.6),h*.4,z+2,3,c[0],c[1],white);
     if(w>10){box(u+w-5,v+2,3,3,z+2,2,'dde6d5','7b9294','f1ecd9');post(u+w-4,v+3,z+4,5,deep)}
     if(mode==='glass')seg([u+w,v+h,2],[u+w,v+h,z],opal,2);
    }
    if(mode==='clinic'){const [x,y]=xy(u+w*.5,v+h,z-1);rect(x-6,y-6,13,13,white);rect(x-4,y-2,9,4,red);rect(x-1,y-5,3,10,red)}
    if(mode==='school'){
     box(u+w*.35,v+h-3,6,4,z-1,12,white,c[1],p[0]);tileRoof(u+w*.35,v+h-3,6,4,z+11,p);
     const [x,y]=xy(u+w*.35+3,v+h+1,z+5);oval(x,y,4,4,ink);oval(x,y,3,3,light);rect(x,y-2,1,3,ink);rect(x,y,3,1,ink);
    }
    if(mode==='bank'||mode==='office')flag(u+1,v+1,z+5,mode==='bank'?(d.foreign?red:teal):(d.stage?deep:red));
    if((mode==='home'||mode==='apart'||mode==='glass')&&rate<.71&&hash(R(u*77+v*93))>rate+.04){
     for(let j=1;j<w-2;j+=3){post(u+j,v+h,0,6,'847567',5);seg([u+j,v+h,1],[u+j+2,v+h,5],'b69c79')}
     const [a,b]=xy(u+w/2,v+h,7);rect(a-4,b-4,9,6,'eee0c2');rect(a-3,b-3,7,2,red);
    }
    if(mode==='shop'){
     const open=rate>0,awning=open?[red,teal,'e29e39'][a%3]:'787874';
     for(let j=0;j<w;j+=1.5)shape([[u+j,v+h,9],[u+j+1.5,v+h,9],[u+j+1.5,v+h+2,6],[u+j,v+h+2,6]],open&&j%3===0?white:awning);
     for(let j=0;j<w-2;j+=3){post(u+j+1,v+h,0,5,open?light:'645f5c',5);if(open)post(u+j+1,v+h,0,2,red,4)}
    }
   });
  }
  function container(u,v,z,k,w=8,h=3.5){
   const [l,r,t]=boxColors[k%6];box(u,v,w,h,z,6,l,r,t,t);
   for(let j=1;j<w;j+=1.5)post(u+j,v+h,z+1,4,r);
   post(u+w,v+h/2,z+1,4,l);
  }
  function warehouse(u,v,w,h,r,on){
   shade(u,v,w,h,10);
   add(u+w/2,v+h/2,()=>{
    box(u,v,w,h,0,13,'e5d2a4','948c79',white);tileRoof(u,v,w,h,13,roofs[r]);
    for(let i=1;i<w-3;i+=5){box(u+i,v+h,3.8,.4,0,9,deep,ink,amber);
     for(let j=2;j<8;j+=2)seg([u+i,v+h+.4,j],[u+i+3.8,v+h+.4,j],on?ink:'939284');
     if(on)seg([u+i,v+h,10],[u+i+3,v+h,10],light,2)}
    for(let i=1;i<w;i+=3)post(u+i,v+h,0,4,amber,1);
   });
  }
  function tank(u,v,ht){
   shade(u-5,v-5,10,10,ht);
   add(u,v,()=>{const [x,y]=xy(u,v);oval(x,y-1,12,5,'676e72');rect(x-12,y-ht,25,ht,'9da8a9');rect(x-11,y-ht,15,ht,'e2dfc8');rect(x-8,y-ht,5,ht,white);
    rect(x-12,y-ht+6,25,3,red);oval(x,y-ht,12,5,white);oval(x,y-ht,9,3,'b8c5bd');rect(x,y-ht-4,3,5,deep);rect(x+7,y-ht,1,ht,deep)});
  }
  function emptyLot(x,y){
   flat(x,y,16,14,0,'b6b790');for(let i=0;i<5;i++){const a=x+hash(i+55)*14,b=y+hash(i+45)*12;flat(a,b,1.3,1,0,'809867')}
   for(let i=0;i<15;i+=3)post(x+i,y+14,0,2,'746859');seg([x,y+14,2],[x+15,y+14,2],'ebdaa9');
  }
  // Inland hills, old workers' housing and the new city skyline.
  for(let u=-126;u<=-30;u+=48)for(let v=-86;v<=154;v+=48){
   if(u+v< -80)continue;
   if(v>160||u< -78||u+v< -39){
    for(let i=0;i<48;i++)tree(u+7+hash(u*35+v+i)*33,v+7+hash(u*21+v+i)*32,i%3,1.5);
    continue;
   }
   flat(u+5,v+5,38,38,0,'c6c29d');
   if(u===-30&&v===58){ // technical school and training yard
    building(u+9,v+8,26,10,3,d.school?0:4,0,'school',d.serviceQuality<60?.07:d.school?.97:.56*d.q);
    flat(u+7,v+22,17,14,0,'cd8a61');flat(u+8,v+23,15,12,0,'f0d7a2');flat(u+8.5,v+23.5,14,11,0,'639b91');
    seg([u+15,v+23],[u+15,v+35],white);const [x,y]=xy(u+15,v+29);oval(x,y,5,2,white);oval(x,y,3,1,'64968b');
    if(d.school||d.apprenticeship)warehouse(u+27,v+23,12,11,d.school?1:2,true);else emptyLot(u+25,v+22);
    for(let i=0;i<d.learners;i++){const a=u+11+i*2.2,b=v+38+i%2;add(a,b,()=>person(a,b,i))}
    if(d.school&&d.serviceQuality>=60)add(u+15,v+18,()=>flag(u+15,v+18,30,red));
   }else if(v===154){
    flat(u+6,v+6,36,36,0,'7ca869');flat(u+6,v+21,36,3,0,'dbcb9e');flat(u+22,v+6,3,36,0,'dbcda5');
    const [x,y]=xy(u+24,v+22);oval(x,y,22,10,white);oval(x,y,19,8,d.q>.4?'6fbdba':'a89d7f');
    if(d.q>.4)add(u+24,v+22,()=>{oval(x,y-1,8,4,opal);rect(x-1,y-14,3,12,'9cd4d2');line([x-6,y-9],[x,y-14],white);line([x,y-14],[x+6,y-9],white)});
    for(let i=0;i<15;i++)tree(u+7+hash(u+i)*34,v+(i%2?7:32)+hash(i+6)*6,i%3,1.1);
   }else if(v===10&&u===-30){
    for(let i=0;i<4;i++){const x=u+7+i%2*17,y=v+7+F(i/2)*17;
     building(x,y,12,13,[7,6,5,4][i],i%2?5:1,i%2?2:5,'glass',d.occ);tree(x+15,y+13,1)}
   }else for(let i=0;i<9;i++){
    const x=u+6+(i%3)*12,y=v+6+F(i/3)*12,seed=F(hash(u*72+v*153+i)*13);
    if(i===2||i===7)tree(x+4,y+3,i%3,1.4);
    else if(u===-30&&v===106&&i<3&&i<d.blocks)building(x,y,10,9,5,1,2,'apart');
    else building(x,y,9.5,8,1+seed%3,[0,1,2,0,4][seed%5],seed%4);
   }
  }
  for(let i=0;i<72;i++)tree(75+hash(i+76)*37,-128+hash(i+41)*36,i%3,1.3);
  for(const u of [18,66])for(const v of [-86,-38,10,58,106,154]){
   if(u+v< -78)continue;
   flat(u+5,v+5,38,38,0,'cfc4a5');
   if(v===-86||u===66&&v===-38){
    if(u===18)for(let i=0;i<4;i++)building(25+i%2*17,v+7+F(i/2)*16,14,12,6-i,2,2,'glass',d.occ);
    else{
     for(let j=0;j<3;j++){tank(u+12+11*j,v+12,17);tank(u+12+11*j,v+24,14)}
     warehouse(u+8,v+31,23,8,2,d.bank>0);
    }
   }else if(u===18&&v===-38){ // bank, exchange and harbour offices
    building(25,-31,13,14,6,1,5,'glass',1-d.credit);
    building(42,-30,12,10,d.high===2?9:5,2,2,'glass',.95-d.credit*.6);
    building(28,-13,22,12,3, d.foreign?4:1,0,'bank',1-d.credit);
    const crest=d.failed?'764850':d.foreign?'b84a36':'267c70';
    add(41,-6,()=>{const [x,y]=xy(39,-1,22);rect(x-8,y-3,16,7,crest);rect(x-6,y-1,12,1,light);rect(x-6,y+1,9,1,light)});
    for(let i=0;i<Math.min(7,R(d.credit*6)+ +(d.late>4));i++)add(38+i,1,()=>person(38+i*2,1.5,i));
   }else if(u===18&&v===10){ // city hall and plaza
    building(28,20,26,15,3,1,0,'office',d.q);
    add(43,32,()=>{
     const [x,y]=xy(41,28,30);
     rect(x-12,y-9,24,10,'bed7be');rect(x+3,y-9,9,10,'588286');
     oval(x,y-9,13,5,'285b66');oval(x,y-12,11,9,'308282');oval(x-3,y-15,7,6,'60b5a6');rect(x-2,y-26,3,6,amber);rect(x-1,y-32,1,6,light);
     for(let i=30;i<54;i+=3.5)post(i,35,0,18,white,3);
     box(28,35,26,2,17,2,white,'a38f77',opal);
     for(let j=0;j<3;j++)box(35-j,36+j,12+2*j,1.3,0,4-j,white,'8a857a','e7dec3');
    });
    for(let j=0;j<5;j++)tree(27+6.6*j,49,j%2,.86);
    if(d.publicStake>0)add(27,42,()=>flag(28,42,0,teal));
    if(d.stage)add(57,42,()=>flag(57,42,0,'b33b31'));
   }else if(u===18&&v===58){ // ten small shopfronts
    for(let i=0;i<10;i++){
     const x=24.5+(i%5)*7.1,y=65+F(i/5)*17;
     building(x,y,6.8,10,2+(i%3===0),[0,1,0,4,2][i%5],i%4,'shop',([3,5,8,1,9,7,2,0,6,4][i]<d.shops)?1:0);
    }
    for(let i=0;i<F(d.shops*.7);i++){
     const a=26+i*5;add(a,99,()=>{box(a,98,4,2,0,3,'bc6a41','703a30',white);post(a+2,99,3,5,deep);const [x,y]=xy(a+2,99,8);
      oval(x,y,6,3,i%2?red:amber);rect(x-1,y-3,3,6,white)});
    }
    for(let i=0;i<d.shops*1.7;i++){const x=27+hash(i+42)*31,y=i%2?96:79;add(x,y,()=>person(x,y,i))}
   }else if(u===18&&v===106){
    building(25,114,20,12,3,5,2,'clinic',d.q);
    building(49,113,10,15,2,4,1);
    building(26,131,14,12,2,0,1);
    if(d.blocks)building(44,131,14,12,4,5,2,'apart');else{tree(52,135,0,1.5);tree(54,143,1,1.3)}
    if(d.q<.49)for(let i=0;i<4;i++)add(28,128+i,()=>post(26+i*4,126,0,30,'9c5935',2));
   }else if(u===18&&v===154){
    if(d.land===1||d.land===2){
     const f=d.land===2?6:3;
     for(let j=0;j<4;j++)building(25+j%2*17,161+F(j/2)*17,13,11,f+(j<2),d.land===1?0:5,d.land===1?0:5,d.land===1?'apart':'glass');
     tree(40,175,2,1.2);tree(57,191,0);
    }else if(d.land===3){
     warehouse(26,162,28,13,1,true);
     if(d.road)flat(23,182,40,6,0,road);
     for(let j=0;j<Math.ceil(d.flow*9);j++)add(28+j%3*9,178+F(j/3)*4,()=>container(28+j%3*9,178+F(j/3)*4,0,j));
    }else{
     flat(25,160,33,30,0,'a4ab7f');warehouse(26,163,17,11,4,false);
     emptyLot(41,174);tree(29,183,0,1.3);tree(35,181,2);
    }
   }else if(v===10){
    building(74,17,13,13,3+d.high,2,5,'glass',d.closed?0:.89);
    warehouse(90,17,16,14,d.repair===-1?2:1,d.repair!==-1);
    if(d.apprenticeship||d.repair===1||d.dispatch)warehouse(73,35,18,10,0,true);else emptyLot(74,35);
    if(d.coop)building(94,35,11,10,2,1,3,'shop',1);else emptyLot(91,34);
    if(d.union)add(75,30,()=>flag(75,30,0,red));
    for(let j=0;j<R(d.workers*10);j++)add(75+j*3,50,()=>person(75+j*3,50,j));
   }else if(v===58||v===106){
    const base=v===58?0:2;
    for(let j=0;j<2;j++){
     const y=v+7+j*17;
     if(j+base<=d.sheds)warehouse(74,y,28,12,[2,1,0,5][base+j],!d.closed&&d.cargo>45+(base+j)*22);
     else {emptyLot(74,y);emptyLot(90,y)}
    }
    for(let j=0;j<d.flow*6;j++)add(104,v+7+j*5,()=>container(104,v+7+j*5,0,j,4,3));
   }else{
    building(73,161,13,13,2,0,1);building(73,178,14,10,2,1,0,'shop',d.trade>.32?1:0);
    building(96,167,12,17,1,1,2,'flat',.9);
    for(let i=0;i<Math.min(13,d.abroad+2);i++){const x=108+i%4*2,y=171+F(i/4)*3;add(x,y,()=>person(x,y,i))}
    for(let i=0;i<4;i++)lamp(122,168+i*4,i*3);
   }
   for(const j of [7,41])tree(u+j,v+39,(u+j+v)%2===0?1:0,.93);
  }
  for(let u=-69;u<112;u+=10)for(let v of [15,53,101,149,193]){
   if(linesU.some(x=>Math.abs(x-u)<7))continue;
   tree(u,v,hash(u+14*v)>.88?3:1,.82);lamp(u+3,v,(u+69)/10+v);
  }
  for(let v=-30;v<156;v+=10){
   if(!linesV.some(y=>Math.abs(y-v)<6))lamp(109,v,(v+30)/10);
  }
  for(let k=0;k<R(54*(1-d.q));k++){
   const v=[58,106,154][k%3],u=hash(423+k)*166-60;
   flat(u,v+hash(k)*3-2,2,1.2,0,'3d535e');
  }
  if(d.year>=2037)add(-6,141,()=>{
   const [x,y]=xy(-6,141);rect(x-4,y-8,2,9,ink);
   rect(x-9,y-12,14,9,ink);rect(x-8,y-11,12,7,d.force?red:d.owner?teal:'876d4e');
   if(d.owner){poly([[x-6,y-8],[x-3,y-11],[x+1,y-8]],white);rect(x-5,y-8,5,3,white)}
   else{rect(x-6,y-10,8,2,white);rect(x-6,y-7,5,1,white)}
   if(d.force){rect(x-3,y-21,3,7,red);rect(x-3,y-13,3,2,red)}
  });
  // Intermodal strip: the railway only exists if this specific event built it.
  flat(120,4,40,149,0,'a2a795');
  
  if(d.train){
   flat(118,2,6,149,0,'716b60');
   for(let j=3;j<152;j+=2)seg([118,j],[124,j],'403f42');
   for(let i of [119.5,122.5])seg([i,2],[i,151],'d3d5ca',2);
  }
  for(let v of [10,58,106]){
   flat(118,v-4,35,8,0,road);
   for(let a=120;a<153;a+=7)seg([a,v],[a+3,v],mark);
  }
  flat(145,4,6,148,0,road);
  for(let v=8;v<154;v+=5)seg([148,v],[148,v+2],'f4e3b8');
  for(let i=0;i<3;i++){
   const v=30+48*i;
   if(d.dock>i||i===0)for(let k=-13;k<16;k+=2)seg([153,v+k],[155,v+k+1],k%4===-1||k%4===3?'ffd168':'596577',2);
   if(d.robots>i)for(let j=0;j<6;j++)seg([143,v-11+j*4],[143,v-9+j*4],'cff9ee/87efd2',1);
  }
  for(let i=0;i<3;i++)for(let j=0;j<6;j++)for(let p=0;p<2;p++){
   const x=125+p*9,y=17+48*i+5.25*j,t=hash(i*79+j*17+p*6+5);
   if(t<.12+d.flow*.98&&(!d.closed||t<.2))add(x+4,y+2,()=>{
    for(let z=0;z<1+F((d.flow+.15)*hash(x*16+y)*2.8);z++)container(x,y,z*6,F(hash(i+z*13+j*35+p*25)*6));
   });
  }
  function crane(u,v,robot,h=48){
   const a=robot?'2e727f/285d78':'bc4225/b74228',b=robot?'c3e3d8/92bdd2':'ff9b37/f48d32',c=robot?'83c2ca/5d88ae':'e56b26/ca6633';
   for(const y of [v-5,v+5]){
    for(const x of [u-5,u+2]){
     box(x-1,y-2,2.5,5,0,4,ink,deep,'8e8980');
     seg([x,y,4],[u-2,y,h*.66],a,4);seg([x,y,4],[u-2,y,h*.66],b,2);
    }
    seg([u-4,y,12],[u+1,y,12],a,2);
   }
   seg([u-2,v,h*.63],[u-2,v,h+14],a,5);seg([u-2,v,h*.63],[u-2,v,h+14],b,3);
   for(let x of [-14,16,24])seg([u-2,v,h+14],[u+x,v,h-11],deep);
   box(u-16,v-1,41,2,h-15,4,b,a,b,white);
   for(let j=-15;j<24;j+=3)seg([u+j,v+1,h-15],[u+j+2,v+1,h-11],c);
   box(u-11,v-3,6,6,h-11,6,white,deep,b);box(u+1,v,4,4,h-20,7,'398398',ink,white);
   seg([u+18,v,h-15],[u+18,v,h-28],ink);seg([u+20,v,h-15],[u+20,v,h-28],ink);
   box(u+17,v-1,4,3,h-29,2,amber,ink,b);
   post(u-2,v,h+14,2,red,2);
  }
  if(d.channel)for(let i=0;i<5;i++){
   const u=213,v=33+23*i;
   add(u,v,()=>{const [x,y]=xy(u,v,-4);oval(x,y,4,2,red);rect(x-1,y-6,2,6,red);rect(x-1,y-6,2,2,light)});
  }
  const cr=[32,121,77,5,146];
  for(let j=0;j<d.cranes;j++){const v=cr[j];add(157,v,()=>crane(157,v,j<d.robots,41+(j<d.robots?18:0)+(j%2)*4))}
  if(d.craneBoat)add(189,93,()=>{box(183,84,12,18,-6,6,red,ink,'8c907e');crane(190,93,false,34)});
  // Beacon on the end of the breakwater.
  add(80,236,()=>{
   const [x,y]=xy(80,236);oval(x,y,15,6,deep);
   for(let j=0;j<34;j++){const w=R(9-j*.105);rect(x-w,y-j,w*2,1,F(j/9)%2?red:white);rect(x+w-4,y-j,5,1,F(j/9)%2?'a54337':'a3acaa')}
   rect(x-10,y-35,20,4,ink);rect(x-6,y-45,12,10,light);rect(x-1,y-45,2,10,deep);
   poly([[x-11,y-44],[x,y-53],[x+11,y-44]],red);rect(x,y-56,1,4,ink);
  });
  queue.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  for(const [z,,paint] of queue){depth=R(z*8);paint()}
  queue=null;
  function ship(x,y,len,idx,passenger,run=0){
   const z=-5,h=passenger?4.5:7,k=len/2,col=passenger?'edf2db':[ink,'a84336',deep,'166361'][idx%4];
   const cut=Math.min(len*.27,6);
   const hull=[[x-h,y-k+cut],[x,y-k],[x+h,y-k+cut],[x+h,y+k-3],[x+h-3,y+k],[x-h+2,y+k],[x-h,y+k-3]];
   const copy=(rise,dx=0,dy=0)=>hull.map(([u,v])=>[u+dx,v+dy,rise]);
   shape(copy(z-3,1,1),'277581/133652');shape(copy(z-1,.5,0),'a6e2cf/365c74');
   for(let j=0;j<7;j++)shape(copy(z+j),j<2?red:col);
   shape(copy(z+7),passenger?white:'b4afa1');
   seg([x+h,y-k+cut,z+7],[x+h,y+k-3,z+7],white);
   if(!passenger){
    for(let i=0;i<F((len-15)/7);i++)for(let j=0;j<3;j++){
     const l=boxColors[(2*i+idx*3+j)%6];
     box(x-6+j*4,y-k+6+i*7,3.8,6.6,z+7,5,l[0],l[1],l[2]);if(i===2&&idx%2===0)box(x-6+j*4,y-k+6+i*7,3.8,6.6,z+12,4,l[0],l[1],l[2]);
    }
   }
   const a=passenger?x-3:x-5,b=passenger?y-k+4:y+k-9,w=passenger?6:10,l=passenger?len-7:6;
   box(a,b,w,l,z+7,6,white,'c3d2c8',white);box(a,b,w,l,z+11,3,teal,deep,white);
   for(let j=0;j<l;j+=2)post(a+w,b+j,z+11,2,light,2);
   box(a+.6,b+1,w-1,l*.56,z+14,2,'e6e9d8','8ea8a9',white);
   post(x,b+3,z+16,passenger?4:9,ink,1);post(x,b+3,z+(passenger?19:24),2,light,2);
   box(a+1,b+l-2,2,2,z+14,5,red,ink,ink);
   if(run)for(let j=0;j<6;j++){
    const v=y+run*(k+1+j*2);seg([x-h-j*.6,v,-6],[x-h-j*.6,v+run*1.6,-6],'a8dcd0/366688');seg([x+h+j*.6,v,-6],[x+h+j*.6,v+run*1.6,-6],'cdeed9/3f6a83');
   }
  }
  function car(u,v,along,sign,i,kind){
   depth=R((u+v)*8);
   const colors=['f1e4c2','f5803e','f7be45','a8dadd','26768a','d55137','90a4ae'];
   const body=kind===1?teal:colors[i%7],len=kind?9:5;
   const obj=(a,b,w,h,z,k,l,r,t)=>along?box(u+a,v+b,w,h,z,k,l,r,t):box(u+b,v+a,h,w,z,k,l,r,t);
   obj(-len/2,-1.7,len,3.4,0,1,ink,ink,ink);
   obj(-len/2,-1.6,len,3.2,1,2,body,body,body);
   if(kind===2){obj(sign<0?-1.5:-4.5,-1.5,6,3,2,5,body,deep,body);obj(sign>0?2:-4,-1.4,2,2.8,3,2,teal,ink,white)}
   else obj(-len/2+.8,-1.5,len-1.6,3,3,kind?3:2,deep,ink,kind?white:body);
   obj(sign>0?len/2-.5:-len/2,-1.5,.7,3,1,1,light,light,light);
  }
  function frame(out,t){
   out.set(base);img=out;moving=true;depth=-31000;
   for(let i=0;i<650;i++){
    const x=F(hash(i+15)*W+Math.sin((t+i*13)*.85)*5),y=F(hash(i+1553)*H);
    if(!sea[y*W+x]||Math.sin(i+t)<-.32)continue;
    rect(x,y,1+hash(i+55)*7,1,i%4?'ace3c7/397092':'f6efcc/779fa6');
   }
   if(night){
    for(let j=0;j<=d.cranes;j++){
     const [x,y]=j===d.cranes?xy(80,236,-13):xy(171,cr[j],-20);
     for(let k=0;k<48;k++){
      const n=hash(j*149+k),a=x+R(Math.sin(t*1.65+n*25)*n*16),b=y+R(n*72);
      if(sea[b*W+a])rect(a,b,1+hash(k+4)*8,1,k%3?'305974/305974':j<d.robots?'28868f/28868f':'bd8757/b48051');
     }
    }
   }
   for(let i=0;i<d.berthed;i++)ship(176,[28,111,70,153][i],i===3?34:39,i,false);
   for(let i=0;i<d.waiting;i++)ship(217+i*8,50+i*55,34,2+i%2,false);
   if(!d.craneBoat&&d.flow>.32&&d.waiting===0){
    let v=(t*4.7+48)%220-15;
    if(v<168)ship(246,v,37,2,false,-1);
   }
   for(let i=0;i<d.ferries;i++){
    const v=180+(t*3.1+i*102/d.ferries+16)%102;
    ship(146+i*6,v,20,0,true,-1);
   }
   for(let i=0;i<d.trucks;i++){
    const sign=i%2?1:-1,z=(t*10.4+hash(i+60)*204)%204;
    if(i%3===0)car(148+sign*1.34,sign>0?z*.69+5:147-z*.69,false,sign,i,2);
    else car(114+sign*1.8,sign>0?z-45:159-z,false,sign,i,2);
   }
   for(let i=0;i<d.cars;i++){
    const sign=i%2?1:-1,z=(t*13+hash(i+100)*304)%304;
    if(i%4===0)car((sign>0?z:304-z)-92,-38+sign*1.8,true,sign,i,0);
    else if(i%3)car([66,18,-30][i%3===1?0:i%4===2?1:2]+sign*1.9,(sign>0?z:304-z)-105,false,sign,i,0);
    else car(((sign>0?z:304-z)%221)-110,[58,106,154][F(i/3)%3]+sign*1.9,true,sign,i,0);
   }
   if(d.bus||!night&&d.q>.2){
    car(20,((t*8+161)%265)-70,false,1,3,1);
    if(d.q>.75)car(112-(t*8+25)%210,152,true,-1,2,1);
   }
   if(d.train)for(let i=0;i<6;i++){
    const y=147-((t*(3+7*d.flow)+10)%258)+i*12;
    if(y>=9&&y<143)car(121,y,false,-1,i===0?1:5,2);
   }
   for(let i=0;i<R(d.foot*36);i++){
    const sign=i%2?1:-1,v=([58,106,154,10][i%4])+sign*5;
    const u=((hash(i*79)*193+t*sign*2.7+19300)%193)-84;
    depth=R((u+v)*8);person(u,v,i);
   }
   for(let i=0;i<R(d.workers*10);i++){
    const v=14+(i*29+2.2*t)%134;depth=R((v+142)*8);person(142,v,0);
   }
   if(night){
    depth=20000;
    const [x,y]=xy(80,236,40);
    if(t%3<1){oval(x,y,9,4,'ffc061/ffab3d');rect(x-6,y-3,12,6,'ffffde/fff6bb')}
    for(let i=0;i<d.cranes;i++)if((t+i)%2<1){
     let [a,b]=xy(155,cr[i],55+(i<d.robots?18:0)+(i%2)*4);rect(a,b,3,2,'ff5244/ff5c51');
    }
   }
   depth=30000;
   for(let j=0;j<4;j++){
    const x=F((t*7+j*13)%930)-70,y=F(100+12*Math.sin(t*.36+j*.4)+j*4);
    line([x-4,y],[x,y+2],white);line([x,y+2],[x+4,y+(Math.sin(t*5+j)>0?0:3)],white);
   }
  }
  return frame;
 }
 return {W,H,build,xy};
})();
if(typeof module==='object')module.exports=NorthInlet;
