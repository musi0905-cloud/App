// Small synthesized sounds (no audio files): intercom ring, door latch, door shut. Follows the same sound switch as the voice.
import {soundOn} from './voice.js';
let ctx=null;
function audio(){try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx}catch{return null}}
function tone(freq,start,dur,{type='sine',gain=.08,to=null}={}){
 const c=audio();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+start;
 o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.05);
}
// Create/resume the AudioContext inside a tap so later sounds are allowed.
export function primeSound(){const c=audio();if(c&&c.state==='suspended')c.resume().catch(()=>{})}
// One intercom ring (two short bursts); resolves when the other side would pick up.
export function ring(){if(!soundOn())return Promise.resolve();for(const t of [0,.5]){tone(440,t,.4,{gain:.045});tone(480,t,.4,{gain:.045})}return new Promise(r=>setTimeout(r,1100))}
export function doorOpen(){if(!soundOn())return;tone(1800,0,.05,{type:'square',gain:.025});tone(220,.08,.5,{gain:.06,to:120})}
export function doorShut(){if(!soundOn())return;tone(1200,0,.03,{type:'square',gain:.02});tone(90,.02,.35,{gain:.12,to:50})}
// The desk has a quiet window wash, a mains hum and a slowly beating overtone.
// One graph lives for the whole session. Fade it out during calls and on the title.
let desk=null,screen='',shift=1;
export function roomTone(view=screen,night=shift){
 screen=view;shift=night;
 const audible=!document.hidden&&soundOn()&&['game','feedback','nightIntro','archive','result'].includes(screen);
 if(!desk&&!audible)return;
 try{
  const c=audio();if(!c)return;
  if(!desk){
   const out=c.createGain();out.gain.value=0;out.connect(c.destination);
   const noise=c.createBuffer(1,c.sampleRate*5,c.sampleRate),samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   const wind=c.createBufferSource(),filter=c.createBiquadFilter();
   wind.buffer=noise;wind.loop=true;filter.type='lowpass';filter.frequency.value=980;filter.Q.value=.35;
   wind.connect(filter).connect(out);wind.start();
   const drones=[60,120.4,180.15].map((frequency,i)=>{
    const oscillator=c.createOscillator(),amp=c.createGain();
    oscillator.frequency.value=frequency;amp.gain.value=[.17,.082,.04][i];
    oscillator.connect(amp).connect(out);oscillator.start();return oscillator
   });
   desk={out,drones,filter}
  }
  const t=c.currentTime;
  desk.filter.frequency.setTargetAtTime(screen==='archive'?480:860+shift*78,t,.5);
  desk.drones[1].frequency.setTargetAtTime(120+shift*.22,t,1);
  desk.out.gain.setTargetAtTime(audible?(view==='nightIntro'?.092:.052):0,t,audible?.45:.026)
 }catch{/* Older embedded browsers can expose only part of Web Audio. */}
}
document.addEventListener('visibilitychange',()=>roomTone());
