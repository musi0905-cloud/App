// Render the lost tape from authored cells. Usage: node production/reel.cjs from the game root.
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const W=960,H=600,FPS=24,canvas=createCanvas(W,H),c=canvas.getContext('2d');
const floor=Math.floor, sin=Math.sin, min=Math.min,max=Math.max;
let seed=404;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const rain=Array.from({length:150},()=>[rand()*1200,rand()*600,200+rand()*460,rand()*10+3]);
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function text(s,x,y,px,col='#dfe8d9',right=false){c.font='bold '+px+'px "DejaVu Sans Mono"';c.fillStyle=col;c.textAlign=right?'right':'left';c.fillText(s,x,y)}
function cover(img,anchor=.5,zoom=1){let k=max(W/img.width,H/img.height)*zoom;c.drawImage(img,(W-img.width*k)/2,(H-img.height*k)*anchor,img.width*k,img.height*k)}
function lamp(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,g)}
function shadow(x,y,w){c.save();c.translate(x,y);c.scale(1,.14);lamp(0,0,w,'rgba(0,0,0,.88)');c.restore()}
const walkX=[253,665,1098,1528,246,665,1099,1531],turnX=[213,583,958,1331,210,579,954,1333];
function actor(i,walk,x,y,h){const src=walk?A.walk:A.turn, mid=walk?walkX[i]:turnX[i],sy=i<4?0:walk?444:512,sh=walk?443:508,k=h/(walk?428:480),bottom=walk?[437,437,437,437,438,440,438,440][i]:[490,491,491,491,493,494,494,493][i];
 shadow(x,y-1,h*.24);
 for(let pass=0;pass<2;pass++)c.drawImage(src,mid-112,sy,224,sh,x-112*k,y-bottom*k,224*k,sh*k);
}
const noise=createCanvas(480,300),n=noise.getContext('2d'),buf=n.createImageData(480,300);
function finish(f,channel,count){
 c.save();c.globalCompositeOperation='screen';lamp(635,85,420,'rgba(255,213,154,.10)');c.restore();
 const g=c.createRadialGradient(470,282,150,470,282,604);g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(1,7,9,.88)');rect(0,0,W,H,g);
 for(let y=0;y<H;y+=4)rect(0,y,W,1,'rgba(3,12,14,.18)');
 for(let j=0;j<buf.data.length;j+=4){let q=rand()*255;buf.data[j]=q;buf.data[j+1]=q;buf.data[j+2]=q;buf.data[j+3]=f===108||f===109?120:8}n.putImageData(buf,0,0);c.drawImage(noise,0,0,W,H);
 rect(25,25,194,45,'#081614b8');rect(43,42,10,10,f%24<18?'#e45e46':'#572c26');text('CAM  '+channel,70,56,24);
 rect(747,25,188,45,'#081614b8');text('04:0'+(channel==='04'?4:3)+':'+String(10+floor(f/FPS)).padStart(2,'0'),914,56,25,'#e7ebd9',true);
 rect(25,H-67,214,41,'#061210bf');text('ENTRY  '+String(count).padStart(3,'0'),42,H-38,23,'#ffe1a0');
 text('B  /  1F',921,H-39,21,'#d5dbcc',true);
}
let A={};
async function run(){
 for(const [key,file] of Object.entries({walk:'production/walk.png',turn:'production/turn.png',lobby:'dist/assets/v2/cctv-lobby.webp',side:'dist/assets/v2/cctv-lobby-side.webp'}))A[key]=await loadImage(file);
 require('./mix.cjs');const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','960x600','-r','24','-i','-','-f','s16le','-ar','48000','-ac','1','-i','production/room.pcm','-c:a','aac','-b:a','96k','-vcodec','libx264','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart','dist/lost-tape.mp4'],{stdio:['pipe','ignore','inherit']});
 for(let f=0;f<240;f++){
  const t=f/FPS,alt=f>=108&&f<168;
  cover(alt?A.side:A.lobby,.5,1.025);
  if(f<108){
   const u=min(1,t/2.5),h=201+238*u/(1.5-.5*u),x=527-54*u,y=311+219*u/(1.5-.5*u);
   const phase=[0,1,2,3,4,5,7,6][floor(t*8)%8];
   if(t<2.5)actor(phase,true,x,y,h);
   else actor(f<96?0:f<102?1:2,false,x,y,h);
  }else if(alt){actor(f<113?3:f<118?4:f<123?5:f<129?6:7,false,611,533,399)}
  rect(0,0,W,H,'rgba(10,33,35,.19)');lamp(457,50,465,'rgba(243,215,146,.13)');
  c.save();c.strokeStyle='rgba(190,225,233,.15)';c.lineWidth=1;
  for(const [x,y,v,l] of rain){let xx=(x+1200-44*t)%1200-120,yy=(y+t*v)%630-20;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx-2,yy+l);c.stroke()}c.restore();
  if(f===168||f===167||f===107)rect(0,0,W,H,'#00100fce');
  finish(f,alt?'04':'01',f<72?17:f<192?18:19);
  if(!proc.stdin.write(canvas.data()))await once(proc.stdin,'drain');
 }
 proc.stdin.end();const [exit]=await once(proc,'close');require('node:fs').unlinkSync('production/room.pcm');if(exit)throw Error('Encoder '+exit);
}
run().catch(e=>{console.error(e);process.exit(1)});
