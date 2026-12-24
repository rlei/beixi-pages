'use strict';
// A pixel harbour drawn at its own resolution. The sun, ships and shore use separate depths.
const drawHarbor=(()=>{
 const cv=document.querySelector('#port'),ct=cv.getContext('2d',{alpha:false});
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let W=600,H=124,shore=95,xsun,back,g,tint=0,era=0,city,raf=0,frame=0;
 let seed=5;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rr=(a,b)=>a+Math.floor(rng()*(b-a+1));
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
 function line(x1,y1,x2,y2,c,b=1){let l=Math.max(1,Math.abs(x1-x2),Math.abs(y1-y2));for(let i=0;i<=l;i++)box(Math.round(x1+(x2-x1)*i/l),Math.round(y1+(y2-y1)*i/l),b,b,c)}
 function disk(x,y,r,c){for(let i=-r;i<=r;i++){let d=Math.round(Math.sqrt(r*r-i*i));box(x-d,y+i,d*2+1,1,c)}}
 function grad(y,end,colors){let a=g.createLinearGradient(0,y,0,end);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));box(0,y,W,end-y,a)}
 const palettes=[
 ['#7995b9','#efa196','#ffb46b','#ffdd8a','#c78280','#93687d','#564e70','#263659','#19253b','#577190','#ffdd91','#fffaaf'],
 ['#5393b8','#8cc8cf','#fad69d','#ffcd88','#91a0ad','#648598','#416480','#284662','#172f4a','#3e83a0','#ffe2ad','#fff8d1'],
 ['#665587','#c17599','#fd9278','#faba77','#a36782','#694d77','#443f66','#202d51','#181f3d','#524875','#ffbb81','#fff0ad'],
 ['#0e203e','#213460','#504474','#a06079','#493f63','#38355b','#252e4d','#182442','#111934','#243859','#e1b987','#ffeec4']];
 function crane(x,y,h,dir,c,lit){
  let k=h/66;
  const r=(a,b,w,v,col=c)=>box(x+(dir<0?-a-w:a)*k,y-b*k,w*k,v*k,col);
  const l=(a,b,u,v,t=1,col=c)=>line(x+a*dir*k,y-b*k,x+u*dir*k,y-v*k,col,t);
  for(let side of [-1,1]){
    let z=side*12;l(z,0,z*.46,32,Math.max(1,Math.round(k*3)));r(z-3,3,7,3);l(z,3,z*.42,18);l(z,0,-z*.4,30);
  }
  r(-10,22,22,2);r(-12,33,26,4);r(-11,44,4,13);r(5,44,4,13);
  l(-9,43,-2,66,2);l(-2,66,4,66,2);l(4,66,8,42,2);l(3,66,19,44);l(3,66,48,44);l(-2,66,-24,44);l(-2,66,40,44);
  r(-26,45,79,3);r(-22,49,11,7);r(-20,50,5,1,lit);r(-3,68,7,3);r(-1,71,1,4);r(-1,72,2,1,'#ffb05f');r(-27,45,3,9);
  for(let i=-20;i<52;i+=5){l(i,45,i+2,42);l(i+2,42,i+5,45)}
  l(-10,38,5,32);l(-10,32,5,39);r(12,43,6,6);r(13,42,4,2,lit);
  r(28,43,1,19);r(34,43,1,19);r(26,25,11,2);l(28,23,31,20);l(34,23,31,20);r(30,21,2,3);
  l(-23,46,51,46,1,lit);l(-10,31,-13,4,1,lit);
 }
 function ship(x,y,k,p){
  const [ink,shade,cream,red]=[p[8],p[7],tint===3?'#ae85a4':'#ffce98',tint===3?'#b65058':'#ca5038'];
  const b=(a,z,w,h,c)=>box(x+a*k,y-z*k,w*k,h*k,c);
  for(let i=0;i<8;i++)b(i,9-i,96-i*2.7,1,i>5?red:ink);
  b(1,10,95,1,shade);b(5,12,17,3,ink);b(7,22,13,11,cream);b(15,21,5,10,shade);b(5,23,17,3,cream);b(7,22,13,1,ink);b(7,18,6,1,shade);b(8,15,6,1,shade);b(9,32,1,10,ink);b(7,28,6,1,ink);b(8,33,2,2,p[10]);b(5,18,3,6,red);b(5,19,3,2,ink);
  for(let i=0;i<6;i++)for(let j=0;j<(i===5?1:2+(i===2?1:0));j++){
   let c=[red,shade,'#b55a42','#4d7690',ink,'#dd8259'][(i*3+j*5+i%2)%6];if(tint===3)c=[shade,red,p[6],p[7]][(i+j)%4];
   b(22+i*11,15+j*5,10,5,c);b(22+i*11,15+j*5,10,1,p[10]+'88');for(let z=0;z<4;z++)b(23+i*11+z*2,14+j*5,1,4,ink+'55');
  }
  b(88,19,1,10,ink);b(87,19,3,1,p[11]);b(88,7,2,1,cream);b(84,7,2,1,cream);
 }
 function base(){
  let rect=cv.getBoundingClientRect(); H=124;W=Math.max(265,Math.round(H*rect.width/Math.max(1,rect.height)));cv.width=W;cv.height=H;
  back=document.createElement('canvas');back.width=W;back.height=H;g=back.getContext('2d');seed=217;
  const p=palettes[tint],night=tint===3,mobile=W<455;xsun=Math.floor(W*(mobile?.515:.555));
  grad(0,shore,[p[0],p[1],p[2],p[3]]);
  let sunH=[47,33,54,30][tint],radius=night?10:17;
  for(let i=5;i>0;i--)disk(xsun,sunH,radius+i*5,p[10]+'13');
  disk(xsun,sunH,radius,p[11]);if(night)disk(xsun-4,sunH-4,9,p[1]);
  if(night)for(let i=0;i<W/5;i++)box(rr(1,W),rr(1,45),1,1,'#ffe9b6aa');
  for(let j=0;j<W/23;j++){
    let x=rr(-4,W),y=rr(4,62),w=rr(16,54); if(Math.abs(x-xsun)<34&&y<sunH+10)continue;
    let c=night?'#91649050':tint===1?'#ffecca7c':'#ffcb9c77';
    for(let i=0;i<12;i++){
      let d=rr(-w,w),l=rr(5,w/2),h=1+Math.floor((1-Math.abs(d)/w)*rng()*6);
      box(x+d,y-h,l,h,c);
    }
    box(x-w-4,y,w*1.6,1,night?'#b0778e33':p[11]+'66');box(x-w-10,y+3,w*.4,1,c);
  }
  for(let i=0;i<55;i++){let x=rr(0,W);box(x,rr(34,82),rr(1,45),1,p[10]+'55')}
  for(let j=0;j<2;j++)for(let x=0;x<W;x++){
   let y=83+4*j-5*Math.cos(x/53)-Math.sin(x*.087)*3-2*Math.sin(x*.183+j*2)+rng()*2;
   box(x,y,1,shore-y,p[4+j]);
  }
  for(let j=0;j<2;j++){
    for(let x=-3;x<W;){
     let w=rr(3,11),y=88+j*4,peak=Math.exp(-Math.pow((x-W*.30)/(mobile?33:51),2))+.62*Math.exp(-Math.pow((x-W*.84)/46,2));
     let h=rr(4,12)+Math.floor(peak*rr(8,41)),c=p[5+j];if(Math.abs(x-xsun)<30)h=Math.min(11,h);
     box(x,y-h,w,h,c);box(x+1,y-h-2,w*.5,2,c);if(rng()<.36)box(x+2,y-h-rr(3,8),1,8,c);
     box(x+w-2,y-h,2,h,p[4+j]);
     for(let u=2;u<h;u+=3)for(let i=1;i<w-2;i+=3)if(rng()<.36)box(x+i,y-h+u,1,1,rng()<.4?p[10]:p[6]);
     x+=w+rr(0,4)
    }
  }
  for(let j=0;j<3;j++)crane(W*.71+j*40,91,rr(26,38),-1,p[6],p[5]);
  if(W>430)crane(W*.17,91,48,1,p[6],p[5]);
  box(0,91,W,5,p[7]);for(let i=0;i<W;i+=9)box(i,91,rr(1,3),1,p[10]);
  let l=W*(mobile?.09:.105),r=W*.91;
  crane(l,93,mobile?68:82,1,p[8],p[6]);crane(r,93,mobile?78:85,-1,p[8],p[6]);
  if(!mobile)crane(r-53,93,61,-1,p[7],p[5]);if(W>680)crane(l+55,94,58,1,p[7],p[5]);
  for(let x=0;x<W;x+=12){
   if(x>W*.235&&x<W*.78)continue;
   for(let j=0;j<rr(1,3);j++){let c=[p[7],p[8],tint===3?'#8f4954':'#ac4941'][rr(0,2)];box(x,90-5*j,11,5,c);box(x,90-5*j,11,1,p[5]);}
  }
  if(city.cap>=124){for(let u=0;u<3;u++){box(W*.38+u*13,82-u%2*4,4,10+u%2*4,p[7]);box(W*.38+u*13,82-u%2*4,4,2,p[10])}}
  for(let i=0;i<W;i+=24){box(i,86,1,9,p[7]);box(i-1,86,3,1,p[11])}
  grad(95,H,[p[5],p[9],p[7]]);
  for(let x=0;x<W;x++){
    let h=rr(1,6);box(x,95,1,h,p[8]+'6b');
    if(x%24===0){for(let y=96;y<rr(102,116);y+=2)box(x+rr(-2,1),y,rr(1,3),1,p[10]+'8e')}
  }
  for(let z=0;z<W*.68;z++)box(rr(0,W),rr(97,123),rr(1,12),1,z%3===0?p[10]+'66':p[8]+'66');
 }
 function draw(ms){
   g=ct;g.drawImage(back,0,0);seed=65;
   let t=ms/1000,p=palettes[tint];for(let j=0;j<53;j++){
    let y=rr(96,123);box(xsun+rr(-20,20)+Math.sin(t*rr(1,3)+y)*4,y,rr(1,13),1,p[10]+(tint===3?'44':j%2?'a0':'76'));
   }
   let pos=W*.61+Math.sin(t*.042)*W*.10-(W<430?41:53);
   box(pos+5,104,W<430?56:82,3,p[8]+'77');ship(pos,104+Math.sin(t)*.43,W<430?.76:1,p);
   for(let j=0;j<40;j++)box(pos+rr(5,72),rr(106,115),rr(1,7),1,j%3?p[8]+'9a':p[10]+'7b');
   for(let j=0;j<6;j++){
    let x=(W*.39+Math.cos(j*2.5)*17+t*2.1+j*5)%W,y=23+Math.sin(j*.68)*9+2*Math.cos(t*.9+j)+j*2;
    let f=Math.round(1.7*Math.cos(t*3.1+j*2));line(x-3,y-f,x,y,p[8]);line(x,y,x+3,y-f,p[8]);
   }
   for(let j=0;j<8;j++){
    let x=(j<4?0:W-34)+(j%4)*11;box(x,116,7,8,p[8]);box(x,116,7,1,p[6])
   }
   if(!reduce.matches)raf=setTimeout(()=>{frame=requestAnimationFrame(draw)},95);
 }
 return (a,b,c)=>{clearTimeout(raf);cancelAnimationFrame(frame);tint=a;era=b;city=c;base();draw(reduce.matches?0:performance.now())};
})();

