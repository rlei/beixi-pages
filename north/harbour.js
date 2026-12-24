'use strict';
// North inlet. A pixel raster in 2:1 projection. Cache the static city and a depth mask;
// only the harbour water, street traffic, trains, ferries and signals move between decisions.
const Bay27=(()=>{
 const W=800,H=544,S=3,P=W*S,Q=H*S,N=P*Q,R=Math.round,F=Math.floor,clamp=x=>Math.max(0,Math.min(1,x));
 const xy=(u,v,z=0)=>[386+2*(u-v),128+u+v-z],at=([u,v,z])=>xy(u,v,z);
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
 // The speaking pedestrian is a real figure in the isometric street, shared
 // by the annual close-up, the city lens and the overview.
 function shopper(i){
  return i%2?[60.5+hash(i+55),65+hash(i+98)*28]:[26+hash(i+42)*30,95.6+hash(i+89)*2]
 }
 function speaker(d){
  const [u,v]=shopper(d.walkers>1?1:0);
  return xy(u,v,8.2)
 }
 // Shopkeepers put the canvas out at 06:30–07:30 and roll it up from
 // 17:30–18:30. Both exposures sample the same length across the light blend.
 function shadeLength(minutes,style){
  const local=(minutes%1440+1440)%1440,offset=(style*7%10)*3;
  const t=clamp(Math.min(local-390-offset,1110-offset-local)/30);
  return t*t*(3-2*t)
 }
 // A virtual day lasts 48 visible seconds. Dawn 03:30–08:30, dusk 15:00–20:30.
 // The noon / night locks use different poses on a twelve-hour clock.
 const solar=(()=>{
  let elapsed=4,mode=0;
  const smooth=t=>t*t*(3-2*t);
  function settings(){
   const p=elapsed%48;
   if(mode===1)return [0,0,'白天',610];
   if(mode===2)return [1,0,'夜晚',1290];
   const minutes=(210+p*30)%1440;
   if(p<10){const z=smooth(p/10);return [1-z,-Math.sin(Math.PI*z),'清晨',minutes]}
   if(p<23)return [0,0,'白天',minutes];
   if(p<34){const z=smooth((p-23)/11);return [z,Math.sin(Math.PI*z),'黄昏',minutes]}
   return [1,0,'夜晚',minutes]
  }
  return {settings,change(){mode=(mode+1)%3},get mode(){return mode},
   step(dt){if(!mode)elapsed=(elapsed+Math.max(0,dt))%48},
   label(){return (mode?'固定':'自动')+' · '+settings()[2]}}
 })();
 // Both light passes share a single minute, including the two sides of a comparison.
 function layers(d){
  const pair=[];
  return {get staticPixels(){return (pair[+(solar.settings()[0]>=.5)]||pair[0]||pair[1])?.staticPixels},
   draw(out,t,night,minutes){(pair[+night]??=build(d,night))(out,t,minutes)},
   release(night){pair[+night]=null}}
 }
 function surface(el,mini,doc){
   const stage=doc.createElement('canvas');
   stage.width=P;stage.height=Q;
   const tmp=stage.getContext('2d',{alpha:false}),out=tmp.createImageData(P,Q),buffer=new Uint32Array(out.data.buffer);
   const width=mini?P/2:P,height=mini?Q/2:Q;
   if(el.width!==width||el.height!==height){el.width=width;el.height=height}
   const ctx=el.getContext('2d',{alpha:false});
   function layer(pair,t,n,alpha,minutes){
    pair.draw(buffer,t,n,minutes);
    if(!mini&&alpha===1){ctx.putImageData(out,0,0);return}
    tmp.putImageData(out,0,0);
    ctx.globalAlpha=alpha;ctx.drawImage(stage,0,0,width,height);ctx.globalAlpha=1;
   }
   return (pair,t)=>{
    const [dark,tint,,minutes]=solar.settings();
    if(dark<.0005){pair.release(true);layer(pair,t,false,1,minutes);return}
    if(dark>.9995){pair.release(false);layer(pair,t,true,1,minutes);return}
    layer(pair,t,false,1,minutes);layer(pair,t,true,dark,minutes);
    const dawn=tint<0,g=ctx.createLinearGradient(0,0,width,0);
    g.addColorStop(0,dawn?'#ffa28f':'#fc8540');g.addColorStop(1,dawn?'#ffabd0':'#ff6238');
    ctx.globalAlpha=.13*Math.abs(tint);ctx.fillStyle=g;ctx.fillRect(0,0,width,height);ctx.globalAlpha=1;
   }
 }
 function build(d,night=false,dawn=false){
  // The title sequence is a separate exposure of the opening city. It never
  // advances the simulation, the map's solar clock or its cache of night colours.
  const lamps=[],twilight=new Map(),lightAt=[1.6,.5,2.4,.15,3.4,1.05,2.95];
  function firstLight(c){
   if(typeof c==='number')return c;
   if(twilight.has(c))return twilight.get(c);
   const day=color(c,false),dark=color(c,true);
   const mix=(shift,f)=>R((1-f)*((dark>>>shift)&255)+f*((day>>>shift)&255));
   const value=(0xff000000|mix(16,.40)<<16|mix(8,.32)<<8|mix(0,.35))>>>0;
   twilight.set(c,value);return value
  }
  const base=new Uint32Array(N),mask=new Int16Array(N),sea=new Uint8Array(W*H);
  let img=base,depth=-32000,moving=false,queue=[],serial=0;
  const C=dawn?firstLight:c=>color(c,night);
  function rect(x,y,w,h,c){
   const f=C(c);const x1=Math.min(P,R((x+w)*S)),y1=Math.min(Q,R((y+h)*S));x=R(x*S);y=R(y*S);const x0=Math.max(0,x);
   if(x1<=x0)return;
   for(let j=Math.max(0,y);j<y1;j++){
    const a=j*P+x0,b=j*P+x1;
    if(moving){for(let i=a;i<b;i++)if(mask[i]<=depth)img[i]=f}
    else if(b-a<8){for(let i=a;i<b;i++){img[i]=f;mask[i]=depth}}
    else{img.fill(f,a,b);mask.fill(depth,a,b)}
   }
  }
  function line(a,b,c,w=.64){
   const x=R(a[0]*S),y=R(a[1]*S),dx=R(b[0]*S)-x,dy=R(b[1]*S)-y,m=Math.max(Math.abs(dx),Math.abs(dy),1),f=C(c),size=Math.max(1,R(w*S));
   for(let i=0;i<=m;i++){
    const X=x+R(dx*i/m),Y=y+R(dy*i/m);
    if(X<0||X+size>P||Y<0||Y+size>Q)continue;
    for(let j=Y*P+X;j<(Y+size)*P+X;j+=P)for(let k=j;k<j+size;k++)
     if(!moving||mask[k]<=depth){img[k]=f;if(!moving)mask[k]=depth}
   }
  }
  function poly(p,c){
   let lo=H,hi=0;const f=C(c);
   for(const a of p){if(a[1]<lo)lo=a[1];if(a[1]>hi)hi=a[1]}
   for(let irow=Math.max(0,R(lo*S));irow<Math.min(R(hi*S),Q);irow++){
    const y=(irow+.5)/S;let left=W,right=-1;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
     const a=p[i],b=p[j];if((a[1]>y)===(b[1]>y))continue;
     const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);left=Math.min(left,x);right=Math.max(right,x);
    }
    if(right>left)rect(left,irow/S,right-left,1/S,f)
   }
  }
  function oval(x,y,w,h,c){const f=C(c);if(!h)return;for(let i=-R(h*S);i<=R(h*S);i++){const a=w*Math.sqrt(Math.max(0,1-i*i/(h*S+.35)**2));rect(x-a,y+i/S,2*a+1/S,1/S,f)}}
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
   rect(x,y,1+hash(i+215)*8,.42,col);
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
  const linesU=[-126,-78,-30,18,66,114],linesV=[-86,-38,10,58,106,154,198];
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
  for(let i=0;i<W*H;i++)sea[i]=+(mask[(F(i/W)*P+i%W)*S]===-32000);
  function tree(u,v,k=0,size=1){
   const [x,y]=xy(u,v),r=R((3.7+hash(x*13+y)*3.6)*size);
   if(x<-12||x>W+12||y<0)return;
   oval(x+3,y,6,2,'6d8d69/233c45');
   add(u,v,()=>{
    const set=[['286259','41815a','84b755','bfd96d'],['285851','347361','57a472','99ce78'],['387258','74a449','a6c85b','d7e87a'],['a45336','d97939','f2ac45','ffd16a']][k];
    const a=y-r-3;
    rect(x-1,y-r,2,r+1,'514743');rect(x-1,y-4,1,3,'bb9060');
    oval(x,a,r,r,set[0]);oval(x-2,a-2,r-1,r-1,set[1]);oval(x-2,a-3,R(r*.77),R(r*.7),set[2]);
    for(let i=0;i<17;i++){const X=hash(x*3+i*8)*r*1.6-r*.92,Y=hash(y*6+i*7)*r*1.36-r*.92;
     oval(x+X,a+Y,r*.27,r*.23,set[+(X+Y<1)+1]);rect(x+X-.8,a+Y-r*.21,1,.6,set[3])}
    for(let n=0;n<11;n++){const X=F(hash(x+n*4)*r*1.6)-r,Y=F(hash(y+n*8)*r)-r;rect(x+X,a+Y,1,1,n%2?set[2]:set[3])}
   });
  }
  function lamp(u,v,i){
   add(u,v,()=>{const [x,y]=xy(u,v);rect(x,y-11,1,11,ink);rect(x-1,y-2,3,2,deep);
    rect(x-2,y-12,5,2,deep);if(i%12<d.lights){if(night){oval(x,y-10,4,3,'443f49/655346');oval(x,y-10,2,2,'ce8141/ca7e42')}rect(x-1,y-11,3,2,light)}
   });
  }
  function person(u,v,k,z=0){
   const [x,y]=xy(u,v,z),shirt=[red,'eeb045',teal,'4872ab','fff1cd','a34242','74a4ab','8b7290'][k%8],coat=k%5;
   oval(x+.7,y,2,.56,'536261');rect(x-.95,y-3,1,3,ink);rect(x+.45,y-2.6,.96,2.4,ink);
   rect(x-1.42,y-5.3,2.8,3.55,deep);rect(x-1.42,y-5.45,2.28,3.22,shirt);
   rect(x-1.5,y-5.3,1,.68,white);rect(x+.45,y-4.9,.55,2,'e6a76c');
   rect(x-1,y-7.3,2.2,2.3,'f3b87d');rect(x-1.15,y-7.8,2.48,1.08,coat?ink:'ffb029');
   rect(x+.7,y-7,.63,1.2,ink);if(!coat)rect(x-1.75,y-7.23,3.3,.55,amber);
   if(k%3===0)rect(x+1.1,y-3.57,1.1,2.1,'964d38')
  }
  function flag(u,v,z,c){const [x,y]=xy(u,v,z);rect(x,y-14,1,14,ink);rect(x,y-14,8,4,c);rect(x+5,y-13,5,4,c);rect(x,y-14,5,1,light)}
  function tileRoof(u,v,w,h,z,p){
   const a=u-.9,b=v-.9,t=u+w+.9,m=v+h+.9,M=v+h/2,K=z+Math.min(9,h*.68);
   shape([[a,b,z],[t,b,z],[t,M,K],[a,M,K]],p[1]);
   shape([[a,m,z],[t,m,z],[t,M,K],[a,M,K]],p[0]);
   shape([[t,m,z],[t,b,z],[t,M,K]],p[1]);
   for(let j=a+.4;j<t;j+=1.36){seg([j,m,z],[j,M,K],p[1],.34);seg([j+.35,m,z],[j+.35,M,K],p[2],.27)}
   for(let i=1;i<5;i++){const v1=m-(m-M)*i/5,z1=z+(K-z)*i/5;for(let j=a+.2;j<t-1;j+=2.7)if(hash(j*v1+z1)>.55)seg([j,v1,z1],[j+1,v1,z1],p[1],.28)}
   seg([a,m,z],[t,m,z],p[2]);seg([a,M,K],[t,M,K],p[2],1.2);
   seg([t,M,K],[t,b,z],p[0]);seg([t,m,z],[t,M,K],p[0]);
  }
  // Distances on a wall follow u or v. Height is measured from the pavement.
  // Project the whole opening, including its trim, onto the owning wall.
  function wall(u,v,side=0){
   const at=(x,z,out=0)=>side?[u+out,v+x,z]:[u+x,v+out,z];
   const patch=(x,z,w,h,c)=>shape([at(x,z),at(x+w,z),at(x+w,z+h),at(x,z+h)],c);
   const arch=(x,z,w,h,c)=>{
    const points=[at(x,z),at(x+w,z)];
    for(let i=0;i<=10;i++)points.push(at(x+w*(1+Math.cos(i*Math.PI/10))/2,z+h-w*(1-Math.sin(i*Math.PI/10))));
    shape(points,c)
   };
   return {at,patch,arch,side}
  }
  const clocks=[],awnings=[];
  function dial(face,x,z,r,large){
   const point=(angle,b)=>face.at(x+(face.side?-1:1)*Math.sin(angle)*r*b/2,z+Math.cos(angle)*r*b);
   function disc(b,c){shape(Array.from({length:36},(_,j)=>point(j*Math.PI/18,b)),c)}
   const rim='203a47/10213b';
   disc(1,rim);disc(.92,'f9c356/c28137');disc(.84,rim);disc(.76,'fff4c9/ffdc80');
   if(large)for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    seg(point(a,.70),point(a,i%3?.62:.52),rim,i%3?.34:.61)
   }
   // Stamp moving hands at their building's depth. Leave them out of the
   // static change detector, and restore the dial from base on every frame.
   const plane=depth;
   clocks.push(minutes=>{
    depth=plane;
    const hour=minutes*Math.PI/360,minute=minutes*Math.PI/30;
    seg(point(hour,-.09),point(hour,.475),rim,large?1.12:.64);
    seg(point(minute,-.12),point(minute,.66),rim,large?.74:.43);
    disc(.104,large?'a63727/883029':rim)
   });
  }
  function windows(u,v,w,h,f,rate,mode){
   for(let side=0;side<2;side++){
    const len=side?h:w,n=F(len/3.2),{patch}=side?wall(u+w,v,1):wall(u,v+h);
    for(let a=0;a<n;a++){
     const k=hash(R(u*881+v*93)+a*47+f*128+293*side),t=(a+.5)*len/n;
     if(!side&&!f&&Math.abs(t-w/2)<2.4)continue;
     const x=t-1,z=f*9+2,frame=side?'314756':'766355',lit=k<rate;
     const glass=lit?(night?(k<.32?'ffe7a2/ffe7a2':'ffb45c/ffb45c'):(side?'30526b':mode==='glass'?'32718a':'376985')):(night?'253b5a/172d4c':mode==='home'?'948974':'465d6a');
     patch(x-.11,z-.25,2.22,5.55,side?'739195':'e4bc94');
     patch(x,z,2,5,frame);patch(x+.17,z+.4,1.66,4.14,glass);
     if(lit){
      patch(x+.19,z+3.26,1.62,1.26,night?'ffcc78/ffca67':side?'648f9c':'9ad3da');
      patch(x+.22,z+.45,.29,2.46,night?'ffcc78/ffdc7f':side?'628b9c':'73b1c2');
      patch(x+.94,z+.25,.18,4.43,frame);patch(x+.05,z+2.99,1.9,.38,frame);
     }else if(mode==='home')patch(x,z+1.94,2,.48,'675748');
     patch(x-.19,z-.36,2.38,.58,side?'b7c1af':'fff1d2');
     if(f&&mode!=='glass'&&lit&&k<.42&&!side){
      patch(x-.12,z-.61,2.24,1.1,'ac573d');patch(x+.08,z+.44,1.84,.85,'4b8757');
      patch(x+.35,z+1,.47,.77,'f6bb4f');patch(x+1.27,z+.9,.36,.78,'e68143')
     }
    }
   }
  }
  function entrance(u,v,x,rate){
   const {patch}=wall(u,v);
   patch(x-1.62,0,3.24,7.5,'bf9a76');patch(x-1.37,0,2.74,7.05,ink);
   patch(x-1.14,.42,2.28,6.12,deep);patch(x-1.06,5.04,2.12,1.27,rate>.7?'8dbdc2/ffc675':'436071');
   patch(x-.87,1.42,1.74,3.09,'2c495b');patch(x+.71,2.6,.24,.64,'eab675');
   patch(x-1.65,7,3.3,.73,white);patch(x-1.48,0,2.96,.42,'d9c39d');
  }
  function building(u,v,w,h,f=2,r=0,a=0,mode='home',rate=d.occ){
   const z=f*9,p=roofs[r],c=faces[a],flatRoof=['glass','clinic','bank','school','flat','apart','office'].includes(mode);
   const vacant=mode==='home'&&(rate===0||hash(R(u*77+v*93))>d.vital+.11);
   if(vacant){r=2;rate=0}
   const closed=mode==='shop'&&rate===0;
   shade(u,v,w,h,z*.76);
   add(u+w/2,v+h/2,()=>{
    box(u,v,w,h,0,z,vacant||closed?'a9a28d':c[0],vacant||closed?'6b7778':c[1],p[0],p[2]);
    for(let j=1;j<f*3;j++){if(j%3!==0){const t=u+hash(j+u*v)*(w-1);seg([t,v+h,3*j],[t+.77,v+h,3*j],c[1],.3)}}
    seg([u+.25,v+h,1],[u+.25,v+h,z],white,.45);seg([u+w-.7,v+h,0],[u+w-.7,v+h,z],c[1],.45);

    for(let i=0;i<f;i++){
     if(mode==='glass'||mode==='apart'||i%3===2){
      seg([u,v+h,i*9+1],[u+w,v+h,i*9+1],mode==='glass'?teal:'cbac90');
      seg([u+w,v+h,i*9+1],[u+w,v,i*9+1],mode==='glass'?deep:'879394');
     }
     windows(u,v,w,h,i,rate,mode);
    }
    entrance(u,v+h,w/2,rate);
    if(!flatRoof){
      const cover=vacant||closed?roofs[2]:p;tileRoof(u,v,w,h,z,cover);
      if(!closed&&!vacant&&w>7){
       if(hash(u*v+17)<d.solar){
        const m=v+h/2,Z=z+Math.min(9,h*.68);
        for(let j=1;j<w-2;j+=2.12){shape([[u+j,m+.43,Z-.5],[u+j+1.95,m+.43,Z-.5],[u+j+1.95,v+h,z+1.18],[u+j,v+h,z+1.18]],'275b7a');seg([u+j,m+.45,Z-.42],[u+j,v+h,z+1.22],'9ac3cb',.35)}
       }else{
        box(u+w*.74,v+h*.72,1.3,1.4,z+3.1,5.1,'c77550','81433a','64382d',white);
        post(u+w*.2,v+h*.5,z+h*.66,5.2,deep,.43);seg([u+w*.2-1.5,v+h*.5,z+h*.66+4],[u+w*.2+1.5,v+h*.5,z+h*.66+4],deep,.35)
       }
      }
     }
    else{
     box(u-.55,v-.55,w+1.1,h+1.1,z,2,p[0],p[1],p[2],white);
     flat(u+.5,v+.5,w-1,h-1,z+2,p[0]);flat(u+1,v+1,w-2,h-2,z+2,mode==='glass'?p[1]:'c4c0ac');
     box(u+1,v+1,Math.min(6,w*.6),h*.4,z+2,3,c[0],c[1],white);
     if(w>10){box(u+w-5,v+2,3,3,z+2,2,'dde6d5','7b9294','f1ecd9');post(u+w-4,v+3,z+4,5,deep)}
     if(mode==='glass')seg([u+w,v+h,2],[u+w,v+h,z],opal,2);
    }
    if(mode==='clinic'){
     const {patch}=wall(u,v+h),x=w/2;
     patch(x-3.1,z-8,6.2,12,white);patch(x-2.21,z-3.65,4.42,3.3,red);patch(x-.81,z-6.5,1.62,9,red)
    }
    if(mode==='school'){
     box(u+w*.35,v+h-3,6,4,z-1,12,white,c[1],p[0]);tileRoof(u+w*.35,v+h-3,6,4,z+11,p);
     dial(wall(u+w*.35,v+h+1),3,z+5.1,4.16,false);
    }
    if(mode==='bank'||mode==='office')flag(u+1,v+1,z+5,mode==='bank'?(d.foreign?red:teal):(d.stage?deep:red));
    if(vacant||((mode==='apart'||mode==='glass')&&rate<.71&&hash(R(u*77+v*93))>rate+.04)){
     const {at,patch}=wall(u,v+h);
     for(let j=1;j<w-2;j+=3){
      patch(j,0,2.41,6,'7b7166');
      seg(at(j,1),at(j+2.18,5),'bc916f',.94);seg(at(j,5),at(j+2.18,1),'9c745a',.94)
     }
    }
    if(mode==='shop')storefront(wall(u,v+h),w,a%10,closed);
   });
  }
  // The market hall is permanent. Trading changes the ground floor of the
  // ten surrounding addresses, never the identity or roof of the street.
  function marketClock(x,y){
   const u=x-5.3,v=y-5.3,size=10.6,cream='ffe4ae',sand='c1906a',tile='267b7b',shadow='163d52';
   shade(x-9,y-7,18,14,30);
   add(x,y,()=>{
    box(x-9,y-7,18,14,0,17,'e6b681','ab6c55',cream);
    for(let i=0;i<5;i++)wall(x-9,y+7).arch(i*3.5+.6,1,2.4,13,'355262');
    for(let i=0;i<4;i++)wall(x+9,y-7,1).arch(i*3.5+.55,1,2.4,13,'273e54');
    box(x-9.4,y-7.4,18.8,14.8,16,2,cream,sand,'e1c698',white);
    tileRoof(x-9,y-7,18,14,18,roofs[4]);
    box(u,v,size,size,18,37,'c96343','8b3b32',cream);
    const front=wall(u,v+size),side=wall(u+size,v,1);
    for(const face of [front,side]){
     const {patch,arch}=face,stone=face.side?sand:cream;
     for(const i of [0,size-.82])patch(i,18,.82,37,stone);
     for(const i of [1.73,4.41,7.09]){
      arch(i,24,1.8,10.4,stone);
      arch(i+.22,24.5,1.36,9.3,'203f53');
      for(let j=25;j<31;j+=1.75)patch(i+.25,j,1.23,.47,'4e7178/df944a')
     }
     for(const z of [21,34.8,36.1,53.8])patch(0,z,size,.74,stone);
     dial(face,size/2,45.55,8.52,true)
    }
    function band(z,h,b,a,c,top){box(u-b,v-b,size+2*b,size+2*b,z,h,a,c,top)}
    for(const face of [front,side]){
     face.patch(0,35,size,1.15,face.side?sand:cream);
     face.patch(0,36.16,size,.49,face.side?'a2765c':white)
    }
    band(54.65,1.25,.25,shadow,ink,sand);
    band(55.8,1.48,.78,cream,sand,white);
    band(57.28,.97,1,tile,shadow,'4d9b8e');
    function crown(z,k,a,b,l,r){
     const left=[x-a,y+a,z],corner=[x+a,y+a,z],right=[x+a,y-a,z];
     const A=[x-b,y+b,k],B=[x+b,y+b,k],C=[x+b,y-b,k];
     shape([left,corner,B,A],l);shape([corner,right,C,B],r);
     for(const m of [-.6,-.2,.2,.6]){
      seg([x+a*m,y+a,z],[x+b*m,y+b,k],'3a948d',.29);
      seg([x+a,y+a*m,z],[x+b,y+b*m,k],'276577',.29)
     }
     seg(left,A,'91c5a5',.44);seg(corner,B,'4eaa9b',.53);seg(right,C,'163d51',.49)
    }
    crown(58.25,69,6.3,1.8,'238385','175268');
    band(69,1,-3.28,'ffd37b','bb7850',cream);
    band(70,3.8,-3.85,shadow,'173047',cream);
    wall(x-1.45,y+1.45).arch(.84,70.5,1.16,2.85,light);
    wall(x+1.45,y-1.45,1).arch(.84,70.5,1.16,2.85,amber);
    crown(73.8,79,2.53,0,tile,shadow);
    post(x,y,78,5,shadow,.62);const [sx,sy]=xy(x,y,82);
    oval(sx,sy,1.46,1.55,amber);rect(sx-.75,sy-1,.88,.84,light);
   })
  }
  const shopStyles=[
   ['b8533e','803c39','fbd69e','1e7973'],['f3ce85','bd8156','fff0b8','b73b2b'],
   ['4d9b95','27646b','ffe9b7','185267'],['ffdfa9','c49871','ad563b','d48525'],
   ['c66a50','98443b','ffdc95','1e776a'],['78b2a5','42817d','ffecbf','b3422d'],
   ['f2b074','b56243','ffe8b7','236d76'],['ffd79f','ce9065','943d35','ae342f'],
   ['a34532','84362f','fddca2','27756d'],['6ba3a0','307277','fff0ba','bd402b']
  ];
  // The ten ranks preserve the identity of each storefront in every frame.
  // An unlit window under its awning is distinct from a vacant shutter.
  const shopRank=[3,5,8,1,9,7,2,0,6,4];
  function storefront(face,len,style,closed,rank=null){
   const dim=rank!==null&&night&&(dawn||rank>=d.lateShop);
   const {patch,at,side}=face,inkwork='253d4a',paint=rank!==null&&rank<d.worn?'928170':shopStyles[style][3];
   const span=len-.74;
   patch(.13,0,len-.26,9.5,inkwork);
   if(closed){
    // One uninterrupted steel shutter. No fabric, boards or paper notices.
    patch(.4,.36,span,8.22,side?'425362/24364a':'596c78/34495f');
    for(let j=1.25;j<8.5;j+=1.19){
     patch(.4,j,span,.32,'293b49/112539');patch(.4,j+.32,span,.22,'81939a/415466')
    }
    patch(.45,.37,span-.1,.55,'a1a99c/577182');patch(len*.5-.51,1.29,1.02,.52,ink);
    return
   }
   if(dim){
    patch(.36,.43,span,7.91,'273d50');patch(.9,1,1.3,6,'42536a');patch(2.8,1.7,2.1,5.5,'203045')
   }else{
    const door=len*.37;
    patch(.36,.43,span,7.91,paint);
    patch(.62,.85,door-.6,6.67,ink);patch(.83,2.12,door-1,4.96,'77b9b4/ffbe54');
    patch(door+.57,1.6,len-door-1.2,5.92,'f9d783/ffd681');
    patch(door+.74,2.36,len-door-1.54,4.65,'5e979b/ffb150');
    for(let j=0;j<3;j++){
     const step=(len-door-1.45)/3;
     patch(door+.69+j*step,2.27,step-.12,1.31+(j%2)*.7,[red,amber,'ffe7bc/fff4b1'][(style+j)%3])
    }
    patch(door+.59,4.66,len-door-1.28,.34,'ffe9b2/fff4ac');
   }
   if(dawn&&rank!==null){
    const plane=depth,door=len*.37,when=lightAt[rank];
    // Clip the warm interior light to the isometric door and display window.
    lamps.push(t=>{
     if(t<when)return;
     depth=plane;
     const hot=t-when>.14;
     patch(.65,1.8,door-.84,4.2,hot?'ffcc78/ffcc78':'cb7841/cb7841');
     patch(door+.27,1.2,len-door-1,4.86,hot?'ffe6a1/ffe6a1':'e98b46/e98b46');
     patch(door+.27,4.1,len-door-1,.37,'c57344/c57344');
     patch(door+.96,1.25,.25,4.8,'9e5d3c/9e5d3c');
     patch(door+.27,1.15,len-door-1,.66,'e68a48/e68a48');
     patch(.36,.1,len-.82,.4,'f7b258/f7b258');
    })
   }
   patch(.27,8.7,len-.54,.74,paint);
   // Only the mounting rail stays on the wall at night. The retractable
   // fabric shares its facade's depth, behind closer passers-by and stalls.
   const plane=depth;
   awnings.push(minutes=>{
    const f=shadeLength(minutes,style);
    if(f<=0)return;
    const out=1.93*f,h=9.15-1.95*f,hem=h-.95*Math.min(1,f*3);
    depth=plane;
    for(let j=0;j<7;j++){
     const a=j*len/7,b=(j+1)*len/7;
     shape([at(a,9.15),at(b,9.15),at(b,h,out),at(a,h,out)],j%2?white:paint);
     shape([at(a,h,out),at(b,h,out),at(b,hem,out),at(a,hem,out)],j%2?'f6d69d':paint)
    }
   })
  }
  function boutique(u,v,w,h,i,closed){
   const rank=shopRank[i],worn=rank<d.worn;
   const [sun,shadeColor,trim,paint]=worn?['bda68b','958579','aa997b','766750']:shopStyles[i],z=[21,18,23,19,21,19,22,18,20,25][i];
   shade(u,v,w,h,11);
   add(u+w/2,v+h/2,()=>{
    box(u,v,w,h,0,z,sun,shadeColor,'b0a285');
    for(const f of [wall(u,v+h),wall(u+w,v,1)]){
     const {side,patch,arch}=f,len=side?h:w,stone=side?'d6ac80':trim;
     const outward=side?i>=5:i<5;
     patch(0,0,.32,z,stone);patch(len-.32,0,.32,z,stone);
     patch(0,9.5,len,.86,stone);patch(0,z-1.68,len,.76,stone);
     const n=i%3===0?3:2;
     for(let j=0;j<n;j++){
      const span=(len-1)/n,x=.5+j*span,H=Math.min(7.5,z-12.72),bottom=z-2.8-H;
      const shape=i%3===1?patch:arch;
      shape(x,bottom,span-.2,H,stone);shape(x+.18,bottom+.37,span-.56,H-.9,ink);
      shape(x+.32,bottom+.8,span-.84,H-1.73,closed||(night&&(dawn||rank>=d.lateShop))?'3c5363':j%2?'447084/ffb754':'55949a/ffdf8e');
      if(dawn&&!closed&&outward){
       const plane=depth;
       // Light the upper windows just after the shop doors.
       lamps.push(t=>{
        if(t<lightAt[rank]+.14)return;
        depth=plane;
        shape(x+.32,bottom+.8,span-.84,H-1.73,j%2?'f7ab4e/ffc263':'ffe8aa/fff5bd');
        patch(x+.19,bottom+H*.60,span-.58,.37,'74472f/9a582b');
        patch(x+.32,bottom+.8,span-.84,.66,'ff9853/fd9637');
       })
      }
      patch(x+.19,bottom+H*.60,span-.58,.37,deep);
      patch(x-.08,bottom-.09,span,.51,stone);
     }
     if(i%3===2||i===9){
      patch(.36,10.68,len-.72,.52,deep);patch(.36,13,len-.72,.45,deep);
      for(let x=.48;x<len-.35;x+=.67)patch(x,11.05,.14,2.1,deep)
     }
     if(outward)storefront(f,len,i,closed,rank);
     else if(!side&&i===9){
      patch(.36,0,len-.72,1.84,stone);
      for(const x of [1,2.52,4.04]){
       arch(x,2.4,1.12,5.63,stone);arch(x+.19,2.75,.74,4.76,'316775')
      }
     }
    }
    box(u-.22,v-.22,w+.44,h+.44,z-.6,1.2,trim,'b98261',white);
    if(i===1||i===3||i===6||i===8){
     tileRoof(u+.37,v+.34,w-.74,h-.68,z+.6,roofs[i===6?1:4]);
    }else{
     flat(u+.56,v+.56,w-1.12,h-1.12,z+.6,'6e7877');
     const f=i<5?wall(u,v+h):wall(u+w,v,1),len=i<5?w:h;
     f.patch(0,z+.55,len,1.52,sun);f.patch(0,z+1.89,len,.68,trim);
     for(let j=0;j<(i%3)+1;j++)f.patch(.48+.48*j,z+2.55+1.03*j,len-.96*(j+1),1.03,j%2?trim:sun);
     f.patch(len*.5-.53,z+1.18,1.06,1.72,paint);
     if(i===9)box(u+.66,v+.92,2.2,2.6,z+.6,3,sun,shadeColor,trim)
    }
   })
  }
  function container(u,v,z,k,w=8,h=3.5){
   const [l,r,t]=boxColors[k%6];box(u,v,w,h,z,6,l,r,t,t);
   for(let j=1;j<w;j+=.91)post(u+j,v+h,z+1,4,r,.43);
   seg([u+w,v+.42,z+.35],[u+w,v+h-.42,z+.35],ink,.32);
   post(u+w,v+.55,z+.5,4.95,t,.48);post(u+w,v+h-.55,z+.5,4.95,t,.48);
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
  // Small structures have separate thresholds, rather than a single prosperity switch.
  function stall(x,y,k){
   add(x+1.6,y+1.6,()=>{
    const a=[red,teal,'ed9b38','317299'][k%4];
    box(x,y,3.8,2,0,2,'dc915a','754844','f7e6be');
    for(let i=0;i<5;i++)box(x+i*.67,y+.3,.56,1,2,.75,i%2?red:amber,teal,i%3?amber:'b2c853');
    post(x+.25,y,1,6,deep,.6);post(x+3,y,1,6,deep,.6);
    const plane=depth;
    // The small stalls have the same rhythm. A work light replaces the
    // canvas at night, so a lit stall remains distinct from an empty shop.
    if(night)post(x+.25,y,6,1,light,1.05);
    awnings.push(minutes=>{
     const f=shadeLength(minutes,k);
     if(!f)return;
     depth=plane;
     const v=y-.5+3.5*f,z=8-2*f;
     for(let i=0;i<6;i++)shape([[x-.6+i*.8,y-.5,8],[x+.2+i*.8,y-.5,8],[x+.2+i*.8,v,z],[x-.6+i*.8,v,z]],i%2?a:white);
     seg([x-.6,v,z],[x+4.2,v,z],a,1)
    })
   })
  }
  function stop(x,y,on){
    add(x+4,y+1,()=>{
      box(x,y,8,2,0,1,'cbbd91',ink,white);
      for(let j=0;j<3;j++)post(x+j*4,y,1,9,deep,.8);
      box(x-.5,y-.4,9,3.1,10,1.3,on?teal:deep,ink,on?'69b1a2':'81898a',white);
      box(x+1,y+.22,6,1,2,.84,'d7954f','976040','ffd38b');
      const [a,b]=xy(x+9.4,y+1.5,8);
      rect(a,b,1,9,ink);rect(a-1.6,b-4.1,4.2,5.7,on?teal:red);rect(a-1.1,b-3.5,3.2,2,white);
      if(!on)line([a-2,b+1],[a+2,b-4],ink,1)
    })
  }
  function arms(x,y){
    add(x+2,y,()=>{
      box(x,y,4.8,4,0,2,deep,ink,'8499a3');
      seg([x+2,y+2,2],[x+1,y+2,11],ink,4);seg([x+2,y+2,2],[x+1,y+2,11],amber,2.7);
      seg([x+1,y+2,11],[x+6,y+2,12],deep,3.4);seg([x+1,y+2,11],[x+6,y+2,12],amber,2);
      post(x+6.5,y+2,6,5,deep,1.8);post(x+6.5,y+2,5,1.4,red,2);
      const [a,b]=xy(x+1,y+2,11);oval(a+1,b+1.2,2.3,2.3,deep);oval(a+.7,b+.8,1.4,1.4,'f9c653');
    })
  }
  function planter(x,y,n){
   add(x,y,()=>{box(x,y,6,2,0,1,'975335','67382d','bd7c4a');
    for(let j=0;j<12;j++){const [a,b]=xy(x+j*.5,y+hash(j*12)*2,2);
     oval(a,b,1.6,1.28,n?'659b58':'9e8d5f');if(n)rect(a-.6,b-.5,1,.86,j%3?amber:red)}})
  }
  function workerRow(x,y,k,hub=false){
   for(let j=0;j<k;j++){
    const a=x+j%6*2.35,b=y+F(j/6)*1.95;
    add(a,b,()=>person(a,b,hub?j*5:j+1))
   }
  }
  // Phased, parcel-sized pixel art. The same geometry is reused in both light states.
  const lots=d.blocks28;
  function barrier(u,v,w){
   add(u+w/2,v,()=>{
    for(let i=0;i<w-1;i+=2){
     box(u+i,v,1.96,.6,0,3.8,i%4?'1e7475':'eeb83e',deep,white);
     if(i%6===0)post(u+i,v,3,2,light,.8)
    }
   })
  }
  function debris(x,y,w,h,green=false){
   for(let j=0;j<w*h/5;j++){
    const u=x+.6+hash(j*53+R(x*5))*(w-2.4),v=y+.4+hash(j*71+R(y*8))*(h-2),t=hash(j*115+11);
    add(u,v,()=>{
     const [a,b]=xy(u,v);
     if(green){oval(a,b,1.3+t*2,.7+t*1.6,'4d714e');oval(a-1,b-1,1.4+t,1.3,'83974f');rect(a,b-2,1,1,j%3?'b0b35d':'e6c05b')}
     else box(u,v,1+t,1.3,0,.7+1.3*t,j%3?'a28a70':'bc6745','6e685a','d9c39d');
    })
   }
  }
  function digger(u,v){
   add(u,v,()=>{
    box(u-2,v-1,6,3,0,2,deep,ink,'655a44');box(u-2,v-1,5,3,2,2,amber,'a6622d',amber);
    box(u-1,v-.9,2,2.7,4,3,'437982',deep,amber);
    seg([u+2,v,3],[u+5,v,9],amber,2.5);seg([u+5,v,9],[u+8,v,2],amber,2);
    box(u+7,v,1.6,2,0,2,deep,ink,'819092')
   })
  }
  function tower(u,v,z,w){
   add(u,v,()=>{
    const [a,b]=xy(u,v),length=Math.max(15,w*1.78);
    rect(a-3,b-z,6,z,'c57226');rect(a-1.6,b-z,2.8,z,'ffd454');
    for(let i=0;i<z-4;i+=5){line([a-2,b-i],[a+2,b-i-4],'9d5929',.7);rect(a-3,b-i,6,.72,amber)}
    const left=a-length*.3,right=a+length*.73;
    rect(left,b-z,right-left,3,'e4952c');rect(left,b-z-1,right-left,1.16,'ffda64');
    rect(left,b-z,6,5,'586776');rect(a-1,b-z-9,1.6,8,amber);
    line([a,b-z-9],[left+3,b-z-1],ink,.6);line([a,b-z-9],[right-2,b-z-1],ink,.6);
    rect(a+2,b-z+2,5,4,deep);rect(a+3,b-z+2.5,2.5,2.5,'afe0e4');
    rect(right-6,b-z+3,.7,z*.39,ink);rect(right-7.5,b-z+3+z*.39,3,2,red);
    rect(a-1,b-z-10,2,1.6,'ff6331/ff6a42')
   })
  }
  function works(u,v,w,h,phase,stories,crane=false,greenfield=false){
   const z=(phase===5?Math.max(1,Math.floor(stories*.55)):stories)*8;
   flat(u,v,w,h,0,phase===3?'ae906c':'c2b49a');
   if(phase<=3){
    if(greenfield&&phase>1){
     flat(u+.8,v+.8,w-1.6,h-1.6,0,'946346');flat(u+1,v+1.25,w-2.65,h-2.85,0,'b08765');
     if(phase===2){
      flat(u+2,v+2,w-5,h-5,0,'815440');digger(u+1,v+h-3);
      for(let j=0;j<4;j++)box(u+w-2.7,v+1.5+2.35*j,2.4,1.9,0,1.2+j%2,'b67b50','885236','d69d63')
     }else{
      for(let j=0;j<3;j++){
       const y=v+2.2+3.1*j;
       flat(u+1,y-1,w-2,2,0,'754a35');box(u+1.3,y-.48,w-3,.9,0,.98,'2c606f','265069','68b1b8');
       for(let i=2;i<w-2;i+=3.5)box(u+i,y-.6,.38,1.14,0,1.14,'a48668','68574c','e1caa4')
      }
     }
    }else if(phase===1){
     flat(u+1,v+1,w-2,h-2,0,'bca571');flat(u+2,v+2,w-4,h-4,0,'927052');
     digger(u+2,v+h*.65)
    }else{
     debris(u,v,w,h,phase===3);
     if(phase===2){
      add(u,v,()=>{box(u,v,w*.68,.95,0,9,'b88d70','736450','dfbc8d');box(u,v,.8,h*.7,0,5,'cd9971','74533e','f2d6ae')});
      digger(u+w*.21,v+h*.6)
     }else{
      flat(u+1,v+1,w-2,h-2,.4,'b69673');
      for(let j=1;j<=w-2;j+=3)post(u+j,v+2,0,3,ink,.68);
      for(let j=0;j<4;j++)box(u+2,v+4+j,4,.78,.4,1.4,'79564d',deep,'bb724d')
     }
    }
   }else{
    add(u+w/2,v+h/2,()=>{
     box(u,v,w,h,0,1.6,'ac9982','827565','d6ceae');
     if(phase>4)for(let i=1;i<w;i+=3.5)for(let j of [1,h-1])post(u+i,v+j,1,z,'656677',1.4);
     if(phase===4){
      flat(u+.6,v+.6,w-1.2,h-1.2,1.68,'947059');
      for(let j=1;j<w;j+=2.2)seg([u+j,v+.6,1.76],[u+j,v+h-.6,1.76],'c69870',.4);
      for(let j=1;j<h;j+=1.8)seg([u+.6,v+j,1.8],[u+w-.6,v+j,1.8],'604f4b',.37);
      for(let j=1;j<w;j+=3.5)box(u+j-.38,v+.4,.77,h-.8,1.82,.81,'b1a38b','776858','ede0c1');
      for(const j of [1,h*.5,h-1]){
       box(u+.4,v+j-.46,w-.8,.92,1.93,.89,'b5a58d','736753','f7e9c4');
       for(let i=1;i<w;i+=3.5){post(u+i,v+j,2.78,2.84,'5d4c49',.61);post(u+i+.24,v+j,5.11,.61,amber,.56)}
      }
      return
     }
     if(phase===6)box(u+.4,v+.4,w-.8,h-.8,1,z-1,'87a397','4a7470','ebe1c3');
     for(let floor=8;floor<=z;floor+=8){
      box(u,v,w,h,floor,1,white,'78838d','e0d9c9');
      for(let i=1;i<w-2;i+=3.5){
       post(u+i,v+h,floor-7,8,'8f7562',.85);
       seg([u+i,v+h,floor-6],[u+i+2.5,v+h,floor],phase===5?'f0a83e':'96caba',.63);
       if(phase===6)seg([u+i,v+h,floor-3],[u+i+2,v+h,floor-3],'294f64',2)
      }
      seg([u,v+h,floor+1],[u+w,v+h,floor+1],floor===z?amber:'b55838',1.28)
     }
     if(phase===6)box(u+w*.45,v+1,w*.32,h*.3,z+1,2,deep,'455565',white);
    });
    if(crane&&phase>=5)tower(u-.5,v+h-1,z+12,w)
   }
   barrier(u,v+h+.5,w);
   if(w>12&&phase>3)workerRow(u+2,v+h+1.4,2,true)
  }
  function idleMill(x,y,w,h,age){
    shade(x,y,w,h,10);
    add(x+w*.5,y+h*.5,()=>{
     box(x,y,w,h,0,13,'948b79','656e67','ac8e7c');
     tileRoof(x,y,w,h,13,age===6?['985441','613f3a','ce8660']:roofs[2]);
     for(let j=1;j<w-3;j+=5){
      box(x+j,y+h,4,.4,0,9,'515b60','424a4b','bdab86');
      for(let k=1;k<9;k+=1.2)seg([x+j,y+h+.45,k],[x+j+4,y+h+.45,k],'767b79',.45);
      if(age===6){
       seg([x+j,y+h+.6,1],[x+j+4,y+h+.6,7],'ac8462',1.65);
       seg([x+j,y+h+.6,7],[x+j+4,y+h+.6,1],'bd9a79',1.65)
      }
     }
     if(age===6)for(let j=0;j<13;j++){
      const a=x+hash(j*25)*w*.85,b=y+h*.50+hash(j*41)*h*.31;
      const [m,n]=xy(a,b,13+(y+h-b)*1.48);
      rect(m,n,2+hash(j+10)*8,1.8,j%2?'603e37':'774a35')
     }
    });
    if(age===6){debris(x,y+h+.5,w,3,true);debris(x+w,y,2.7,h,true)}
    if(age===7){tower(x+2,y+h,29,w);barrier(x,y+h+1,w)}
  }
  // New street front on the ridge. Every stage is drawn from the annual ledger.
  const invested=d.metro?.north?.projects||[],project=id=>invested.find(a=>a.id===id);
  const hospital=project(1),wind=project(4),ath=project(2);
  const rail='fff2d6/d4c8a9',cedar='155e5e/163347',patina='3ca594/276476',copper='d87942/8c4936',glow='ffefba/ffd376';
  function schoolHall(u,v,p){
   const full=p.applied===1;
   flat(u+5,v+5,38,38,0,'86ad72');
   flat(u+7,v+17,34,19,0,'d9c9a7');
   flat(u+20,v+30,8,12,0,'e5d6b3');
   if(full){
    building(u+7,v+9,9,21,3,2,2,'flat',.9);
    building(u+30,v+9,10,21,3,2,2,'flat',.9)
   }else{for(let i=0;i<4;i++)tree(u+9+i*9,v+10,i%3)}
   building(u+15,v+13,16,12,full?3:2,2,2,'flat',.9);
   add(u+25,v+26,()=>{
    const z=full?27:18,entrance=v+26;
    box(u+17,v+24,12,2,0,z,cedar,'194454','b7815e',rail);
    for(let i=0;i<3;i++)box(u+15.5+i*.5,entrance,15-i,4-i,0,1+i*.7,'bca886','967b62',rail);
    for(let j=0;j<6;j++){
     let x=u+17+2.35*j;box(x,entrance,.82,.82,2,z-3,'fff5cf','bf9768',rail);
     box(x-.2,entrance-.2,1.3,1.2,z-2,1,rail,rail,rail)
    }
    shape([[u+15,entrance+1,z-1],[u+31,entrance+1,z-1],[u+23,entrance+1,z+5]],'eed098');
    seg([u+15,entrance+1,z-1],[u+23,entrance+1,z+5],rail,1.25);
    seg([u+23,entrance+1,z+5],[u+31,entrance+1,z-1],rail,1.25);
    box(u+19,v+14,8,8,z+1,4,'f9d690','b88160',cedar,rail);
    const [x,y]=xy(u+23,v+18,z+6);
    for(let k=0;k<9;k++){const a=11*Math.sqrt(1-(k/9)**2);oval(x,y-k,a,3,cedar);oval(x-1,y-k-1,a*.82,2.2,patina)}
    rect(x-1,y-14,1.4,5,rail);oval(x-.4,y-15,1.45,1.45,glow)
   });
   for(let j=0;j<6;j++){
    const a=u+9+5.6*j,b=v+37; if(j!==2&&j!==3)tree(a,b,j%2,.78);else lamp(a,b,j)
   }
   for(let k=0;k<(night?1:full?10:4);k++){let a=u+13+hash(k+61)*22,b=v+31+hash(k+32)*5;add(a,b,()=>person(a,b,k))}
   if(p.phase===5)works(u+30,v+9,10,17,5,3,true,true);
  }
  function arena(u,v,p){
   const full=p.applied===1,att=p.good?1:.27;
   flat(u+5,v+5,38,38,0,'bbbc9b');
   add(u+23,v+23,()=>{
    const a=u+24,b=v+24;
    function ring(w,h,z,col){
     const pts=[];
     for(let i=0;i<46;i++){
      const t=i*Math.PI/23;pts.push([a+w*Math.cos(t),b+h*Math.sin(t),z]);
     }
     shape(pts,col)
    }
    for(let i=0;i<(full?9:4);i++)ring(19,17,i,['3c5861','4b7680','e6bd77','a24b37','f0d7b6','527784','a24b37','c96848','eec68d'][i]);
    const ht=full?9:4;
    ring(19,17,ht,rail);ring(18.4,16.3,ht+.5,'2f4d5a');
    for(let k=0;k<5;k++)ring(18-k*.86,16-k*.84,ht-k*.58,k%2?'eb9752':'b34837');
    for(let j=0;j<Math.round((full?146:54)*att);j++){
     const a0=j*2.3999,r=hash(230+j)*3;
     const [x,y]=xy(a+(17.6-r)*Math.cos(a0),b+(15.6-r)*Math.sin(a0),ht+1-r*.78);
     rect(x,y,.95,1,['f6de93','fff7df','356999','ae3736','b1dcdf'][j%5])
    }
    ring(14,12,ht-2,'f7c496');ring(13.45,11.44,ht-2,'a9492e');ring(12.5,10.6,ht-2,'65924d');
    for(let i=0;i<6;i++)flat(a-9+i*3,b-5.8,3,11.6,ht-1.6,i%2?'61ae56/39805e':'76ba59/41845d');
    const z=ht-1.3;
    for(const i of [-9,0,9])seg([a+i,b-5.8,z],[a+i,b+5.8,z],rail,.48);
    for(const i of [-5.8,5.8])seg([a-9,b+i,z],[a+9,b+i,z],rail,.48);
    const [cx,cy]=xy(a,b,z);oval(cx,cy,4,2,rail);oval(cx,cy,3.3,1.6,'6ca54f');
    for(const i of [-9,9]){
     for(const j of [-2,2])post(a+i,b+j,z,2.5,rail,.47);
     seg([a+i,b-2,z+2.5],[a+i,b+2,z+2.5],rail,.56)
    }
    for(let j=0;j<8;j++){const [x,y]=xy(a-7+hash(j+512)*14,b-4+hash(j+411)*8,z);rect(x,y-2,1.1,2,j%2?'fdf3be':'214572')}
    for(const i of [-1,1])for(const j of [-1,1]){
     let x=a+14*i,y=b+14*j;
     post(x,y,0,ht+14,'344d55',1.2);
     const [tx,ty]=xy(x,y,ht+14);
     rect(tx-4,ty-3,9,4,deep);
     for(let col=0;col<4;col++)for(let row=0;row<2;row++)rect(tx-3.5+col*2,ty-2.6+row*1.6,1.5,1.1,p.good?'fff0d6/fff8c0':'b7bda3/567083')
    }
    if(full)for(let k=0;k<3;k++){
     const [x,y]=xy(a+12+k*2,b+12-k*2);rect(x-1,y-4,2.3,5,'1c4859')
    }
   });
   for(let i=0;i<7*att;i++){const a=u+13+3.1*i,b=v+40;add(a,b,()=>person(a,b,i))}
   if(p.phase===5)tower(u+39,v+28,28,17)
  }
  function spaceLab(u,v,p){
   const full=p.applied===1;
   flat(u+5,v+5,38,38,0,'a6b1a8');
   warehouse(u+8,v+9,26,12,2,true);
   building(u+7,v+25,14,12,full?3:2,5,5,'glass',.94);
   if(full)building(u+25,v+8,12,10,2,5,2,'office',1);
   const x=u+31,y=v+29;
   add(x,y,()=>{
    box(x-6,y-6,12,12,0,2,'6a8795','4a616c','d0d5c9',rail);
    for(let j of [-4,4])seg([x+j,y,2],[x,y,13],rail,1.6);
    const [a,b]=xy(x,y,15),w=full?1:.73;
    const loc=(m,n)=>[a+(m*.86-n*.50)*w,b+(m*.50+n*.86)*w];
    poly([loc(-13,0),loc(13,0),loc(6,7),loc(-6,7)],'9aaeb0');
    for(let j=0;j<6;j++)line(loc(-12+j,j),loc(12-j,j),j%2?rail:'b7c8c0',1.4);
    poly(Array.from({length:28},(_,j)=>loc(14*Math.cos(j*Math.PI/14),4.3*Math.sin(j*Math.PI/14))),'e3f0e2');
    for(const j of [-12,0,12])line(loc(j,0),loc(0,-10),'5e7180',.7);
    const c=loc(0,-10);oval(c[0],c[1],1.6,1.6,'d45139/ff795e')
   });
   if(p.phase===5)tower(u+37,v+12,32,14);
   flag(u+9,v+39,0,copper)
  }
  for(const [u,v,id] of [[-78,10,2],[-30,-38,0],[-126,10,3]]){
    const p=project(id);
    if(!p){
     flat(u+5,v+5,38,38,0,'8eb075');
     flat(u+5,v+23,38,2.5,0,'d5ca96');
     flat(u+23,v+5,2.5,38,0,'d5ca96');
     for(let j=0;j<38;j++)tree(u+7+hash(j+u+id)*34,v+7+hash(v+j*7)*34,j%3,.9);
     continue
    }
    if(p.phase<4){
     flat(u+5,v+5,38,38,0,'b9b497');
     works(u+8,v+9,30,26,[1,3,4,5][p.phase],id===2?2:3,true,true);
     if(p.phase===3)tower(u+38,v+28,32,21)
    }else if(id===0)schoolHall(u,v,p);else if(id===2)arena(u,v,p);else spaceLab(u,v,p)
  }
  for(let i=0;i<350;i++){
    const u=-155+hash(4700+i)*234,v=-122-u+hash(i+3200)*36;
    if(!(u>-122&&u< -82&&v>14&&v<54)&&(v< -86||u< -78||u+v< -116))tree(u,v,i%3,1.08+hash(i)*.45)
  }
  if(wind){
   if(wind.phase<4)works(145,134,12,10,wind.phase+2,2,true,true);
   else{
    warehouse(142,132,17,10,1,true);
    if(wind.phase===5)tower(158,141,25,11)
   }
  }
  const fans=[];
  if(wind)for(const [i,[u,v]] of [[199,21],[199,74],[199,125]].entries()){
    if(i>0&&wind.applied!==1&&wind.phase!==5)continue;
    const [x,y]=xy(u,v),h=37+(i%2)*7;
    add(u,v,()=>{
     oval(x,y+3,9,3,'b3e4de/427291');oval(x,y,6,3,'53777f');
     rect(x-3,y-9,6,10,'eda334');rect(x-2,y-9,2,10,glow);
     if(wind.phase<2||wind.phase===5&&i>0)return;
     poly([[x-2.2,y-9],[x-1,y-h],[x+1,y-h],[x+2.2,y-9]],rail);
     rect(x-1.9,y-9,4,3,copper);rect(x-2,y-h-2,6,3,'c4d2cd');
     if(wind.phase>=3)fans.push([x,y-h,u+v,i]);
    })
  }

  // Inland hills, old workers' housing and the new city skyline.
  for(let u=-126;u<=-30;u+=48)for(let v=-86;v<=154;v+=48){
   if(u===-78&&v===10||u===-30&&v===-38||u===-126&&v===10)continue;
   if(u+v< -80){for(let j=0;j<52;j++)tree(u+7+hash(j+22)*34,v+7+hash(j+502)*34,j%3,1.12);continue}
   if(v>160||u< -78||u+v< -39){
    for(let i=0;i<48;i++)tree(u+7+hash(u*35+v+i)*33,v+7+hash(u*21+v+i)*32,i%3,1.5);
    continue;
   }
   flat(u+5,v+5,38,38,0,'c6c29d');
   if(u===-78&&v===58){
    flat(u+5,v+5,38,38,0,'89ae6c');
    for(let j=0;j<4;j++){
     const x=u+7+(j%2)*18,y=v+7+F(j/2)*18,ph=lots.homes[j],z=3+j%2+F(j/2);
     if(!ph){for(let n=0;n<6;n++)tree(x+2+hash(j*16+n)*10,y+hash(j*66+n)*13,n%3,.88)}
     else if(ph<7)works(x,y,13,12,ph,z,true,true);
     else{building(x,y,13,12,z,j%2?1:2,2,'apart',d.vital);planter(x,y+13,true);tree(x+14,y+11,1,.8)}
    }
    if(lots.homes[0]){
     flat(u+21,v+6,3,36,0,'d7cdac');flat(u+5,v+21,37,2,0,'d7cdac');
     for(let i=0;i<4;i++)lamp(u+22,v+8+8*i,i+1)
    }
   }else if(u===-30&&v===58){ // technical school and training yard
    building(u+9,v+8,26,10,3,d.school?0:4,0,'school',d.serviceQuality<60?.07:d.school?.97:.56*d.q);
    flat(u+7,v+22,17,14,0,'cd8a61');flat(u+8,v+23,15,12,0,'f0d7a2');flat(u+8.5,v+23.5,14,11,0,'639b91');
    seg([u+15,v+23],[u+15,v+35],white);const [x,y]=xy(u+15,v+29);oval(x,y,5,2,white);oval(x,y,3,1,'64968b');
    if(d.school||d.apprenticeship)warehouse(u+27,v+23,12,11,d.school?1:2,true);else emptyLot(u+25,v+22);
    for(let i=0;i<d.learners;i++){const a=u+11+i*2.2,b=v+38+i%2;add(a,b,()=>person(a,b,i))}
    if(d.apprenticeship||d.school||d.year>=2031&&d.students){workerRow(-19,83,Math.min(11,2+d.learners),true);arms(-5,91)}
    if(d.campus)building(-16,65,11,8,4,2,2,'school',d.q);
    if(d.school&&d.serviceQuality>=60)add(u+15,v+18,()=>flag(u+15,v+18,30,red));
   }else if(v===154){
    flat(u+6,v+6,36,36,0,'7ca869');flat(u+6,v+21,36,3,0,'dbcb9e');flat(u+22,v+6,3,36,0,'dbcda5');
    const [x,y]=xy(u+24,v+22);oval(x,y,22,10,white);oval(x,y,19,8,d.q>.4?'6fbdba':'a89d7f');
    if(d.q>.4)add(u+24,v+22,()=>{oval(x,y-1,8,4,opal);rect(x-1,y-14,3,12,'9cd4d2');line([x-6,y-9],[x,y-14],white);line([x,y-14],[x+6,y-9],white)});
    if(d.park){for(let j=0;j<3;j++){planter(u+9+j*9,v+17,true);stall(u+10+j*6,v+28,j)}}
    for(let i=0;i<(d.park?15:d.q>.72?10:4);i++)tree(u+7+hash(u+i)*34,v+(i%2?7:32)+hash(i+6)*6,i%3,1.1);
   }else if(v===10&&u===-30){
    for(let i=0;i<4;i++){const x=u+7+i%2*17,y=v+7+F(i/2)*17;
     building(x,y,12,13,[7,6,5,4][i],i%2?5:1,i%2?2:5,'glass',d.occ);tree(x+15,y+13,1)}
   }else for(let i=0;i<9;i++){
    const x=u+6+(i%3)*12,y=v+6+F(i/3)*12,seed=F(hash(u*72+v*153+i)*13);
    const isOld=u===-30&&v===106;
    const phase=isOld?lots.renew[[0,0,-1,1,1,2,2,-1,2][i]]||0:0;
    const gone=isOld&&[4,6,3,0,1].slice(0,lots.empty).includes(i);
    if(phase===7)building(x,y,10,9,4+i%3,i%2?2:1,2,'apart',gone?0:d.vital);
    else if(phase>1)works(x,y,9.5,8,phase,4+i%3,[0,3,5].includes(i));
    else if(i===2||i===7)tree(x+4,y+3,i%3,1.4);
    else{
     building(x,y,9.5,8,1+seed%3,[0,1,2,0,4][seed%5],seed%4,'home',gone||phase===1?0:d.occ);
     if(phase===1)barrier(x,y+9,10);
     if(gone&&lots.decline>=2)debris(x,y+8.45,9,2.5,true)
    }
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
    building(42,-30,12,10,d.high===2?8:4,2,2,'glass',.95-d.credit*.6);
    building(28,-13,22,12,3, d.foreign?4:1,0,'bank',1-d.credit);
    const crest=d.failed?'764850':d.foreign?'b84a36':'267c70';
    add(41,-6,()=>{const {patch}=wall(39,-1);patch(-4,18,8,7,crest);patch(-3,22,6,1,light);patch(-3,20,4.5,1,light)});
    for(const i of [29,48])planter(i,.7,true);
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
    for(let j=0;j<3;j++)planter(27+j*10,48,d.q>.78);
    stop(49,50,d.bus);if(d.serviceQuality>90){tree(57,32,1);tree(26,35,0)}
   }else if(u===18&&v===58){ // ten small shopfronts
    // The street bends around the corner. All ten shutters face the viewer.
    flat(24,64,36,36,0,'d7bc91');
    for(let j=0;j<10;j++)seg([24+j*3.6,64],[24+j*3.6,100],'c5a984',.32);
    marketClock(38.5,72.7);
    for(const x of [25,28,49.5])tree(x,66,2,.75);
    for(let i=0;i<10;i++){
     const side=i>=5,x=side?53.6:24+i*5.92,y=side?64+(i-5)*5.82:84.65;
     const age=lots.shut[shopRank[i]];
     boutique(x,y,side?5.8:5.82,side?5.7:8.25,i,age>0);
     if(age>=4)debris(x+(side?6:.3),y+(side?.5:8.5),side?1:4.7,side?4.7:1,true)
    }
    for(let j=0;j<d.stalls;j++)stall(24.4+j*5.73,98.9,j);
    for(let i=0;i<d.walkers;i++){
     const [x,y]=shopper(i);
     add(x,y,()=>person(x,y,i))
    }
   }else if(u===18&&v===106){
    building(25,114,20,12,hospital?.phase>=4?(hospital.applied===1?5:4):3,5,2,'clinic',d.power?1:d.q);
    if(d.power||d.nightCare){
      add(26,128,()=>{for(let k=0;k<6;k++){post(26+k*3,127,0,9,deep,.6);post(26+k*3,127,8,2,light,2)}});
      workerRow(29,128,d.nightCare?6:3)
    }
    if(d.busLine&&d.bus){stop(27,147,true);workerRow(37,148,5)}

    if(!hospital&&!d.modernClinic)building(49,113,10,15,2,4,1);
    building(26,131,14,12,2,0,1);
    if(d.blocks)building(44,131,14,12,4,5,2,'apart');else{tree(52,135,0,1.5);tree(54,143,1,1.3)}
    stop(46,146,d.bus);
    if(d.q>.82){planter(26,128,1);planter(33,128,1);workerRow(40,127,3)}
    else workerRow(30,128,R((1-d.q)*14));
    if(hospital&&hospital.phase<4){
     if(d.modernClinic)building(47,114,11,14,4,5,2,'clinic',d.q);
     else works(47,114,11,14,hospital.phase+2,4,true,true);
     tower(58,126,40,17);
    }else if(d.modernClinic||hospital)building(47,114,11,14,hospital?.applied===1?6:4,5,2,'clinic',d.q);
    if(hospital?.phase>=4){
     const height=hospital.applied===1?45:36;
     add(37,126,()=>{
      box(31,124,11,4,0,6,'457d88','255875','d5eaea',rail);
      box(31,116,8,7,height+1,3,'e9d8b8','bcac95',rail);
      const [x,y]=xy(35,120,height+5);
      rect(x-6,y-3,12,4,'cb3931/ff6053');rect(x-2,y-7,4,12,'cb3931/ff6053');
      for(const h of [15,16])seg([41,122,h],[50,122,h],'93c3c0',2)
     });
     add(43,128,()=>{box(39,128,5,2,0,3,rail,'a2c2bf',rail);box(40,128,2,1,3,1,'da4338','b73022',red)});
     if(hospital.phase===5)tower(58,126,52,15)
    }
    if(d.q<.49)for(let i=0;i<4;i++)add(28,128+i,()=>post(26+i*4,126,0,30,'9c5935',2));
   }else if(u===18&&v===154){
    if(lots.west===1){
     warehouse(26,163,17,11,4,false);barrier(25,190,33);barrier(27,175,18);digger(43,182)
    }else if(lots.west>1&&lots.west<7){
     if(lots.west<=3||d.land===3){
       works(26,162,28,13,lots.west,2,true);
       for(let j=0;j<3;j++){const a=26+j*10;add(a,183,()=>container(a,182,0,3+j,8,4))}
       if(lots.west===2)debris(25,179,34,11)
     }else for(let j=0;j<4;j++)works(25+j%2*17,161+F(j/2)*17,13,11,lots.west,(d.land===2?6:3)+(j<2),j===0)
    }else if(d.land===1||d.land===2){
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
    if(d.apprenticeship||d.repair===1||d.dispatch||d.joint)warehouse(73,35,18,10,0,true);else emptyLot(74,35);
    if(d.coop)building(94,35,11,10,2,1,3,'shop',1);else emptyLot(91,34);
    if(d.union)add(75,30,()=>flag(75,30,0,red));
    // Keep the six stations and inspection post in sync with the cutaway.
    for(let k=0;k<6;k++){
     const x=73+5.9*k;
     if(k<d.bots)arms(x,45);
     else add(x+2,47,()=>person(x+2,47,k))
    }
    add(109,48,()=>person(109,48,0));
    if(d.bots>1&&!d.coop)add(94,35,()=>container(94,35,0,2,7,3));
    if(!d.dispatch&&!d.apprenticeship&&d.repair===-1)add(78,35,()=>{for(let i=0;i<3;i++)container(78,35,i*6,1+i,10,4)});
   }else if(v===58||v===106){
    const base=v===58?0:2;
    for(let j=0;j<2;j++){
     const y=v+7+j*17;
     const state=lots.industry[base+j];
     if(state===4){
      warehouse(74,y,28,12,[2,1,0,5][base+j],true);
      for(let k=0;k<2;k++)add(90+k*5,y+14,()=>person(90+k*5,y+14,3+k));
      if(base+j>0)add(76,y+2,()=>{post(76,y+2,9,19,ink,4);post(76,y+2,13,15,'eae2ca',3);post(76,y+2,23,3,red,3)})
     }
     else if(state>=5)idleMill(74,y,28,12,state);
     else if(state)works(74,y,28,12,state+3,2,true);
     else {emptyLot(74,y);emptyLot(90,y)}
    }
    for(let j=0;j<6;j++)add(104,v+7+j*5,()=>{for(let k=0;k<(lots.industry[base+F(j/3)]===4?d.piles-j*.44:0);k++)container(104,v+7+j*5,k*6,j+2*k,5,3)});
    if(v===106)for(let j=0;j<d.stacked*lots.industry.filter(a=>a===4).length/4;j++){
     let a=76+F(j/3)*8.3,b=143;
     add(a,b,()=>container(a,b,(j%3)*5,j+4,7.2,3))
    }
    if(d.train)stop(90,v+36,true);
   }else{
    building(73,161,13,13,2,0,1);building(73,178,14,10,2,1,0,'shop',d.trade>.32?1:0);
    building(96,167,12,17,1,1,2,'flat',.9);
    stop(91,188,d.bus);
    if(d.abroad>7)stall(102,186,0);
    if(d.abroad>11)stall(106,186,1);
    if(d.abroad>15)stall(84,181,2);
    if(d.ferryLine){stop(121,175,true);add(124,175,()=>flag(125,174,0,red));workerRow(117,179,6)}
    if(d.link)building(84,161,10,12,3,2,2,'flat',.91);
    for(let i=0;i<Math.min(22,d.abroad+2);i++){const x=108+i%4*2,y=171+F(i/4)*3;add(x,y,()=>person(x,y,i))}
    for(let i=0;i<4;i++)lamp(122,168+i*4,i*3);
   }
   for(const j of [7,41])tree(u+j,v+39,(u+j+v)%2===0?1:0,.93);
  }
  for(let u=-69;u<112;u+=10)for(let v of [15,53,101,149,193]){
   if(linesU.some(x=>Math.abs(x-u)<7)||(v===101&&u>23&&u<60))continue;
   tree(u,v,hash(u+14*v)>.88?3:1,.82);lamp(u+3,v,(u+69)/10+v);
  }
  for(let v=-30;v<156;v+=10){
   if(!linesV.some(y=>Math.abs(y-v)<6))lamp(109,v,(v+30)/10);
  }
  for(let k=0;k<R(54*(1-d.q));k++){
   const v=[58,106,154][k%3],u=hash(423+k)*166-60;
   flat(u,v+hash(k)*3-2,2,1.2,0,'3d535e');
  }
  if(d.year>=2034)add(-6,141,()=>{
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
     if(hash(41*i+j*83+idx*116)>.20+d.cargo/205)continue;
     const l=boxColors[(2*i+idx*3+j)%6];
     box(x-6+j*4,y-k+6+i*7,3.8,6.6,z+7,5,l[0],l[1],l[2]);if(i===2&&idx%2===0||hash(41*i+j*83+idx*116)<(d.cargo-95)/145)box(x-6+j*4,y-k+6+i*7,3.8,6.6,z+12,4,l[0],l[1],l[2]);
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
  function frame(out,t,minutes=night?1290:610){
   out.set(base);img=out;moving=true;
   const quarter=15*F(minutes/15);
   for(const hands of clocks)hands(quarter);
   for(const lamp of lamps)lamp(t);
   for(const [x,y,dist,i] of fans){
    depth=R(dist*8)+2;
    for(let k=0;k<3;k++){
     const a=.74*t+2*Math.PI*k/3+i*.69,c=Math.cos(a),s=Math.sin(a);
     const at=(d,b)=>[x+.86*(d*c-b*s),y+d*s+b*c];
     poly([at(0,0),at(7,-1.7),at(26,0),at(7,1.1)],'fff7d9/abd0ce');
     line(at(22,0),at(26,0),'e26344/ff9077',.75)
    }
    oval(x,y,2.3,2,'436176');oval(x-.3,y-.3,1.55,1.55,rail)
   }

   for(const awning of awnings)awning(minutes);
   depth=-31000;
   for(let i=0;i<1200;i++){
    const x=F(hash(i+15)*W+Math.sin((t+i*13)*.85)*5),y=F(hash(i+1553)*H);
    if(!sea[y*W+x]||Math.sin(i+t)<-.32)continue;
    rect(x,y,1+hash(i+55)*7,.42,i%4?'ace3c7/397092':'f6efcc/779fa6');
   }
   if(night){
    for(let j=0;j<=d.cranes;j++){
     const [x,y]=j===d.cranes?xy(80,236,-13):xy(171,cr[j],-20);
     for(let k=0;k<48;k++){
      const n=hash(j*149+k),a=x+R(Math.sin(t*1.65+n*25)*n*16),b=y+R(n*72);
      if(sea[R(b)*W+R(a)])rect(a,b,1+hash(k+4)*8,.63,k%3?'305974/305974':j<d.robots?'28868f/28868f':'bd8757/b48051');
     }
    }
   }
   for(let i=0;i<d.berthed;i++)ship(176,[28,111,70,153][i],i===3?34:39,i,false);
   for(let i=0;i<d.waiting;i++)ship(217+i*8,50+i*55,34,2+i%2,false);
   if(!d.craneBoat&&d.flow>.32&&d.waiting===0){
    let v=(t*4.7+48)%220-15;
    if(v<168)ship(246,v,37,2,false,-1);
   }
   for(let j=0;j<d.bridge;j++){
    const sign=j%2?1:-1,z=(t*(8+hash(j+45)*4)+hash(j+12)*91)%97;
    car(sign>0?116+z:213-z,-38+sign*2,true,sign,j,j%4===0?2:0)
   }
   if(d.busLine&&d.bus)car(62-(t*7+6)%60,152,true,-1,3,1);
   for(let i=0;i<d.ferries;i++){
    const v=178+(t*4.8+i*102/d.ferries+8)%102;
    ship(146+i*6,v,20,0,true,-1);
   }
   if(d.inTransit){
     depth=16000;
     const tx=134+(d.leaving?1:-1)*Math.sin(t*.68)*1.3;
     ship(tx,197,18,0,true);
     const drift=(t*.15)%1;
     const a=d.leaving?116+drift*14:130-drift*14;
     for(let j=0;j<3;j++){
       const u=a+(j-1)*2.6,v=181-j%2*4;
       person(u,v,2+j);box(u+.8,v+1,2.1,1.9,0,3.8,j===1?red:amber,deep,white)
     }
     box(117,167,5,11,0,2,ink,deep,ink);
     box(117,167,5,8,2,6,'e2ad58','b6663e','fff2ce');
     box(117,175,5,3,2,4,teal,ink,white);
     for(let j=0;j<4;j++)box(123+(j%2)*2.9,169+F(j/2)*3,2.6,2.4,0,2.7,'bf8052','704936','f3bf85');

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
   for(let i=0;i<d.extraBus;i++)car(-95+(t*12+82+i*105)%208,104,true,1,2,1);
   for(let i=0;i<d.stalls*2;i++){
    const u=24+(i*7+t*(i%2?.83:-.73)+430)%32,v=i%2?92:100;
    depth=R((u+v)*8);person(u,v,i)
   }
   for(let i=0;i<d.travellers;i++){
    let u=100+(i*9.15+t*2.1)%33,v=175.5+(i%3)*1.9;
    depth=R((u+v)*8);person(u,v,i+4)
   }
   for(let i=0;i<d.robots;i++){
    const v=[32,121,77,5,146][i],u=161+6.3*(1+Math.sin(t*.83+i*2.8)),z=23+4*Math.sin(t*1.6+i);
    depth=R((u+v+5)*8);
    seg([u-2,v,50+i%2*4],[u-2,v,z+6],deep,.38);seg([u+2,v,50+i%2*4],[u+2,v,z+6],deep,.38);
    container(u-3,v-1,z,i+2,6,2)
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
  frame.staticPixels=base;
  return frame;
 }
 return {W:P,H:Q,build,xy,S,solar,surface,layers,speaker,shadeLength};
})();
if(typeof module==='object')module.exports=Bay27;
