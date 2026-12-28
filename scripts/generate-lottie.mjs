import fs from 'node:fs';
const palette=[[1,0.478,0.184,1],[1,0.384,0.647,1],[0.149,0.812,0.757,1],[1,0.839,0.361,1],[0.553,0.482,1,1]];
const targets=[[200,24],[286,47],[344,105],[356,184],[321,263],[249,325],[158,342],[76,319],[34,246],[44,155],[91,72],[151,32]];
const layers=targets.map((target,i)=>{const color=palette[i%palette.length];const round=i%3===1;const sz=round?[14,14]:[12,i%2?30:22];const start=[200+(i%3-1)*8,186+(i%4-2)*5,0];const end=[target[0],target[1],0];const rot=[i*31,(i%2?-1:1)*220];const shape=round?{ty:'el',d:1,s:{a:0,k:sz},p:{a:0,k:[0,0]},nm:'Ellipse Path 1'}:{ty:'rc',d:1,s:{a:0,k:sz},p:{a:0,k:[0,0]},r:{a:0,k:3},nm:'Rectangle Path 1'};
return {ddd:0,ind:i+1,ty:4,nm:`Confetti ${i+1}`,sr:1,ks:{o:{a:1,k:[{i:{x:[0.667],y:[1]},o:{x:[0.333],y:[0]},t:0,s:[0],e:[100]},{t:6,s:[100],e:[100]},{t:34,s:[100],e:[0]},{t:52,s:[0]}]},r:{a:1,k:[{i:{x:[0.2],y:[1]},o:{x:[0.4],y:[0]},t:0,s:[rot[0]],e:[rot[1]]},{t:52,s:[rot[1]]}]},p:{a:1,k:[{i:{x:0.16,y:0.88},o:{x:0.3,y:0},t:0,s:start,e:end},{t:52,s:end}]},a:{a:0,k:[0,0,0]},s:{a:1,k:[{i:{x:[0.2],y:[1]},o:{x:[0.3],y:[0]},t:0,s:[25,25,100],e:[100,100,100]},{t:12,s:[100,100,100],e:[72,72,100]},{t:52,s:[72,72,100]}]}},ao:0,shapes:[{ty:'gr',it:[shape,{ty:'fl',c:{a:0,k:color},o:{a:0,k:100},r:1,nm:'Fill 1'},{ty:'tr',p:{a:0,k:[0,0]},a:{a:0,k:[0,0]},s:{a:0,k:[100,100]},r:{a:0,k:0},o:{a:0,k:100},sk:{a:0,k:0},sa:{a:0,k:0},nm:'Transform'}],nm:'Group 1',np:2,cix:2,bm:0,ix:1,mn:'ADBE Vector Group',hd:false}],ip:0,op:52,st:0,bm:0};
});
const data={v:'5.9.0',fr:60,ip:0,op:52,w:400,h:360,nm:'TOMO Celebration',ddd:0,assets:[],layers};
fs.writeFileSync('src/assets/lottie/celebration-burst.json',JSON.stringify(data));
console.log('generated',data.layers.length,'layers');
