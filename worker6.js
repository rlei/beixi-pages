'use strict';
importScripts(...['world','vote','life','chance','decisions','outlook','economy','council','history','future6','study6'].map(name=>name+'.js?v=71'));
self.onmessage=({data})=>{
 const r=makeStudy6(data);
 while(!batch6(r,200))self.postMessage({done:r.i});
 self.postMessage({done:r.i,result:finishStudy6(r)});
 self.close();
};
