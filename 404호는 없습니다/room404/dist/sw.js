const CACHE='room404-v1.0.0';
const FILES=['./lost-tape.mp4','./lost-tape.webm','./nightwatch.js','./family.png','./threshold.png','./','./index.html','./style.css','./game.js','./engine.js','./story.js','./replay.js','./voice.js','./sfx.js','./manifest.webmanifest','./data/visitors.json','./data/anomalies.json','./data/scenarios.json','./data/story_visitors.json','./data/story_scenes.json','./data/story_endings.json','./data/story_slots.json','./data/story_gates.json','./data/story_evidence.json','./data/story_flow.json','./data/character_assets.json','./data/scene_layout.json','./stage.js','./walk.js','./figures.js','./data/visitor_figures.json',...['NPC01','NPC02','NPC03','NPC04','NPC05','NPC06','NPC07','NPC08','NPC09','NPC10'].map(id=>`./assets/v5/figure-${id}.webp`),'./assets/clips/NPC06_v10r5/clip.json','./assets/clips/NPC06_v10r5/arrive-0.webp','./assets/clips/NPC06_v10r5/arrive-1.webp','./assets/clips/NPC06_v10r5/stay-0.webp','./assets/clips/NPC06_v10r5/stay-1.webp','./assets/clips/NPC06_v10r5/stay-2.webp','./assets/clips/NPC06_v10r5/leave-0.webp','./assets/clips/NPC06_v10r5/leave-1.webp','./assets/clips/side/side.json','./assets/clips/side/NPC06-0.webp','./assets/clips/side/NPC07-0.webp','./assets/clips/side/NPC09-0.webp',...['CH09','CH10','MC15','MC25','CH06','CH08'].map(id=>`./assets/v5/figure-${id}.webp`),...['BG01','BG02','BG03','BG04','BG05','BG06','BG06_interior','BG07','BG08','BG09','BG10','BG11','BG12','BG13_2026','BG13_2004'].map(id=>`./assets/bg/${id}.webp`),'./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png',...['cctv-lobby','cctv-lobby-side','cctv-hall','cctv-elevator','cctv-stairs','cctv-parking','door-closed','door-open','title-night','guard-office','intercom-desk','ledger-desk','ending-dawn','visitor-01-walk','visitor-02-walk','visitor-03-walk','visitor-04-walk',...[1,2,3,4].flatMap(n=>[`visitor-0${n}-walk-toward`,`visitor-0${n}-walk-away`,`visitor-0${n}-gestures`]),'cctv-hall-side','cctv-elevator-lobby','cctv-stairs-up','cctv-parking-side','door-far','cctv-lobby-top','prop-hat','prop-umbrella','prop-mask','prop-phone','prop-parcel','prop-glove','visitor-01-stand','visitor-02-stand','visitor-03-stand','visitor-04-stand','visitor-05-stand','visitor-06-stand','visitor-07-stand','visitor-08-stand','visitor-05-gestures','visitor-05-walk-toward','visitor-06-gestures','visitor-06-walk-toward','visitor-07-gestures','visitor-07-walk-toward','visitor-08-gestures','visitor-08-walk-toward','prop-bag','prop-cap-reflective','prop-card','prop-flowers','prop-keys','prop-medicine','prop-paper','prop-toolbox','lobby-door-inside','guard-monitors','ending-404'].map(n=>`./assets/v2/${n}.webp`)];
// v0.19.0: all ten role figures (a save from before the pinned pairs can hold any visitor x scenario, so any role may show), the NPC06 v10r5 clip pages and the side walks. QA sheets,
// review videos, source ZIPs and frame PNGs (asset-source/) are never part of the game.
// Ambient video loops use offline posters. The playable tape needs byte ranges for offline seeking.
async function tapeResponse(request){
 const cache=await caches.open(CACHE), file=await cache.match(request.url,{ignoreSearch:true});
 if(!file)return fetch(request);
 const range=request.headers.get('range');if(!range)return file;
 const match=/^bytes=(\d*)-(\d*)$/.exec(range);if(!match)return file;
 const data=await file.blob(),size=data.size;
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 const end=match[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1;
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(data.slice(start,end+1),{status:206,headers:{
  'Accept-Ranges':'bytes','Content-Type':request.url.includes('.webm')?'video/webm':'video/mp4',
  'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1)
 }})
}
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(FILES);await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('room404-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(/\/lost-tape\.(mp4|webm)$/.test(url.pathname)){event.respondWith(tapeResponse(event.request));return}
 if(url.pathname.endsWith('.mp4'))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(event.request,{ignoreSearch:true});if(cached)return cached;try{return await fetch(event.request)}catch(error){if(event.request.mode==='navigate')return await cache.match('./index.html');throw error}})());
});
