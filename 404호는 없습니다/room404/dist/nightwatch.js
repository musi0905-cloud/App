// Independent tape investigation and ending collection. Never write to story saves here.
const $=id=>document.getElementById(id);
const collectionKey='404_collection_v1', tapeKey='404_tape_v1';
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{$('storageNotice').hidden=false}}
export function collect(...runs){
 return [...new Set(runs.flatMap(ids=>Array.isArray(ids)?ids:[]).filter(id=>typeof id==='string'&&/^E(0[1-9]|[12]\d|30)$/.test(id)))].sort()
}
export function markEndings(...ids){
 const set=collect(read(collectionKey),...ids);
 write(collectionKey,set);
 $('galleryBtn').textContent='결말 보관함  ·  '+set.length+' / 30';
 return set
}
export function finding(step,t){
 return Number.isFinite(t)&&(step===0?t>=4.5&&t<7:step===1&&t>=8&&t<=10.1)
}
export function setupExtras({getEndings,replay,soundOn}){
 const tape=$('tape'),video=$('lost'),note=$('tapeNote'),gallery=$('gallery');
 let step=0;
 const primary=video.canPlayType('video/mp4; codecs="avc1.42E01E"')?'lost-tape.mp4':'lost-tape.webm';
 const fallback=primary.endsWith('mp4')?'lost-tape.webm':'lost-tape.mp4';
 video.ontimeupdate=video.onseeked=()=>{
  const t=video.currentTime,alt=finding(0,t);
  $('playhead').textContent=t.toFixed(1)+' / 10초';
  $('tapeReadout').textContent=(alt?'CAM 04　04:04:':'CAM 01　04:03:')+(10+Math.min(9,Math.floor(t)))+'　ENTRY 0'+(t<3?17:t<8?18:19)
 };
 function jog(delta){video.pause();video.currentTime=Math.max(0,Math.min(10,video.currentTime+delta))}
 $('earlier').onclick=()=>jog(-1);$('later').onclick=()=>jog(1);
 const prompts=['두 카메라의 시각이 다르다. 04시 04분이 찍힌 구간에서 화면을 멈추고 표시하라.','현관의 ENTRY는 누적 출입 횟수다. 사람이 사라진 뒤 숫자가 한 번 더 오른 구간을 표시하라.'];
 function showTape(){
  $('tapeTask').textContent=step<2?'대조 0'+(step+1)+' / 02':'대조 완료';
  $('tapePrompt').textContent=prompts[step]||'두 번째 출입';
  $('markTape').hidden=step===2;$('retryTape').hidden=step!==2;
  $('tapeVerdict').hidden=step!==2;
  $('tapeBtn').textContent=read(tapeKey)===true?'분실 영상  ·  대조 완료':'분실 영상  ·  10초의 공백';
 }
 showTape();
 $('tapeBtn').onclick=()=>{
  step=read(tapeKey)===true?2:0;note.textContent='';showTape();
  tape.showModal();tape.scrollTop=0;video.muted=!soundOn();
  if(!video.getAttribute('src'))video.src=primary;
  video.currentTime=0;
  if(step!==2&&!matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(()=>{note.textContent='재생 버튼을 눌러 영상을 확인하세요.'})
 };
 tape.onclose=()=>video.pause();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
 $('tapeClose').onclick=()=>tape.close();
 $('retryTape').onclick=()=>{step=0;showTape();video.currentTime=0;note.textContent='';video.play().catch(()=>{})};
 video.onerror=()=>{if(video.getAttribute('src')===primary){video.src=fallback;video.load();return}note.textContent='영상 연결이 끊겼습니다. 인터넷 연결 후 영상을 다시 열어 주세요.';video.removeAttribute('src')};
 $('markTape').onclick=()=>{
  video.pause();if(!video.readyState){note.textContent='먼저 영상을 재생해 주세요.';return}
  if(!finding(step,video.currentTime)){note.textContent=step?'ENTRY 숫자가 018에서 바뀌는 순간을 찾으세요.':'오른쪽 위 시계에서 분 단위를 확인하세요.';return}
  step++;
  if(step===2){write(tapeKey,true);note.textContent='기록에 두 번째 출입을 표시했다.'}
  else note.textContent='CAM 04만 정확히 1분 빠르다. 이어서 재생해 두 번째 단서를 찾으세요.';
  showTape()
 };
 $('galleryBtn').onclick=()=>{
  const ids=markEndings(),list=$('shelf');list.replaceChildren();
  for(const e of getEndings()){
   const b=document.createElement('button');b.disabled=!ids.includes(e.id);
   b.textContent=e.id.slice(1)+'  ·  '+(b.disabled?'미발견':e.title);
   b.onclick=()=>{gallery.close();replay(e)};list.append(b)
  }
  gallery.showModal();gallery.scrollTop=0
 };
 $('galleryClose').onclick=()=>gallery.close();
}
