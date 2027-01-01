// 인터넷 없이도 열리게 저장합니다. 큰 파일(목소리, 바둑 두뇌)은 화면이 뜬 뒤 하나씩 받습니다. (build.py가 만드는 파일)
if('serviceWorker'in navigator&&'caches'in window)addEventListener('load',async()=>{try{
 await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;navigator.storage?.persist?.().catch(()=>{});
 const c=await caches.open('baduk-data-ff6e68c2c4');for(const f of ["net-big-data.js", "net-data.js", "voice-course.json", "voice-say.json", "voice-theory.json", "voice-words.json"])if(!await c.match(f))await c.add(f);
}catch{}});
