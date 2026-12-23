// Procedural, deterministic sound design. PCM mono, 48kHz.
const fs=require('node:fs'),hz=48000,b=Buffer.alloc(hz*20);
let seed=401,low=0,rumble=0;
const sin=(f,t)=>Math.sin(Math.PI*2*f*t);
for(let i=0;i<hz*10;i++){
 const t=i/hz;seed=seed*16807%2147483647;const white=seed/1073741824-1;
 low+=.16*(white-low);rumble+=.01*(white-rumble);
 let v=.09*low+.24*rumble+.017*sin(59.9,t)+.01*sin(120,t)+.038*sin(74,t)*Math.sin(t*.33);
 for(const step of [.02,.52,1.02,1.52,2.02,2.5,4.23,4.81]){
  const d=t-step;if(d<0||d>.5)continue;
  v+=(.17+.13*Math.min(1,step/2))*(Math.sin(6.283*d*(125-80*d))+low)*Math.exp(-d*22)+.15*white*Math.exp(-d*90);
 }
 for(const event of [3,4.5,7,8]){
  const d=t-event;if(d<0||d>.8)continue;
  v+=.22*white*Math.exp(-d*42);
  if(event===3||event===8)v+=.08*(sin(1450,d)+.3*sin(2900,d))*Math.exp(-d*14);
 }
 if(t>7)v+=.09*(sin(82,t)+sin(83,t))*Math.sin((t-7)/3*Math.PI);
 b.writeInt16LE(Math.tanh(v)*30000*Math.min(1,t*10,(10-t)*8),2*i);
}
fs.writeFileSync('production/room.pcm',b)
