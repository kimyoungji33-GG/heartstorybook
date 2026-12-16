/* 마음동화책방 새 도서관 · 모든 화면이 함께 쓰는 부분 */
(()=>{
 // 홈페이지 안에서는 옆 폴더로, 미리보기에서는 지금 열려 있는 책방 주소로 이어 줘요.
 const live='https://kimyoungji33-gg.github.io/heartstorybook/';
 const site=/github\.io$/.test(location.hostname)?'../':live;
 const store={
  get(k,d){try{const v=localStorage.getItem('hsb2.'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},
  set(k,v){try{localStorage.setItem('hsb2.'+k,JSON.stringify(v));}catch(e){}}
 };
 const icons={
  shelf:'<svg viewBox="0 0 24 24"><path d="M4 4v16M20 4v16M4 9h16M4 15h16"/><path d="M7 9V5.5M9.5 9V6M12 15v-4M14.5 15v-3.5"/></svg>',
  room:'<svg viewBox="0 0 24 24"><path d="M5 12V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3"/><path d="M3 12h18v5H3zM5 17v2M19 17v2"/></svg>',
  mail:'<svg viewBox="0 0 24 24"><path d="M4 7h16v11H4z"/><path d="m4 7 8 6 8-6"/></svg>',
  home:'<svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10M10 20v-5h4v5"/></svg>'
 };
 function dock(current){
  const items=[['shelf','책장','index.html#same-day'],['room','거실',site+'livingroom/room/'],['mail','우체통',site+'mailbox.html'],['home','처음으로',site+'index.html']];
  const nav=document.createElement('nav');nav.className='dock';nav.setAttribute('aria-label','책방 길');
  nav.innerHTML=items.map(([k,label,href])=>`<a href="${href}"${k===current?' aria-current="page"':''}>${icons[k]}<span>${label}</span></a>`).join('');
  document.body.append(nav);
 }
 // 책장 넘기는 소리: 녹음 파일 없이 종이 스치는 소리를 짧게 만들어요. 처음에는 꺼 둬요.
 let ctx;
 function rustle(){
  try{
   ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
   const len=Math.floor(ctx.sampleRate*.32),buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
   for(let i=0;i<len;i++){const t=i/len;d[i]=(Math.random()*2-1)*Math.sin(Math.PI*t)**2*.5;}
   const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
   f.type='bandpass';f.frequency.value=2600;f.Q.value=.7;g.gain.value=.22;
   src.buffer=buf;src.connect(f).connect(g).connect(ctx.destination);src.start();
  }catch(e){}
 }
 function toast(text){
  let t=document.querySelector('.toast');
  if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t);}
  t.textContent=text;t.classList.add('show');clearTimeout(t.timer);t.timer=setTimeout(()=>t.classList.remove('show'),3600);
 }
 const sealSvg=(date)=>`<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="#c4553f" stroke-width="5" opacity=".85"/><circle cx="60" cy="60" r="43" fill="none" stroke="#c4553f" stroke-width="1.6" opacity=".7"/><text x="60" y="58" text-anchor="middle" font-family="Gamja Flower,sans-serif" font-size="25" fill="#c4553f">다 읽었어요</text><text x="60" y="82" text-anchor="middle" font-family="Gamja Flower,sans-serif" font-size="15" fill="#c4553f">${date||''}</text></svg>`;
 const today=()=>{const d=new Date();return `${d.getMonth()+1}월 ${d.getDate()}일`;};
 window.HSB={site,store,dock,rustle,toast,sealSvg,today};
})();
