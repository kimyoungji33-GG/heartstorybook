/* 마음동화책방 새 도서관 · 모든 화면이 함께 쓰는 부분 */
(()=>{
 // 홈페이지 안에서는 옆 폴더로, 미리보기에서는 지금 열려 있는 책방 주소로 이어 줘요.
 // 12-23: 내 컴퓨터에서 시험할 때(localhost)도 옆 폴더로 이어 줘요. 홈페이지 주소는 그대로예요.
 const live='https://kimyoungji33-gg.github.io/heartstorybook/';
 const site=/github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)?'../':live;

 // 12-23: 언어 — 주소의 ?lang=ko|en|es 를 먼저 보고, 없으면 책방 전체가 함께 쓰는 'heart-language' 를 봐요. 처음에는 한국어예요.
 const LANGS=['ko','en','es'];
 const lang=(()=>{
  let q=null,saved=null;
  try{q=new URLSearchParams(location.search).get('lang');}catch(e){}
  try{saved=localStorage.getItem('heart-language');}catch(e){}
  return LANGS.includes(q)?q:LANGS.includes(saved)?saved:'ko';
 })();
 try{localStorage.setItem('heart-language',lang);}catch(e){}
 document.documentElement.lang=lang;

 // 화면 글자: [한국어, English, Español]
 const T={
  siteName:['마음동화책방','Heart Storybook Library','Biblioteca de Cuentos del Corazón'],
  langWord:['언어','Language','Idioma'],
  dockLabel:['책방 길','Library menu','Menú de la biblioteca'],
  dockShelf:['책장','Bookshelf','Estante'],
  dockRoom:['거실','Living room','Sala'],
  dockMail:['우체통','Mailbox','Buzón'],
  dockHome:['처음으로','Home','Inicio'],
  sealText:['다 읽었어요','I read it!','¡Lo leí!'],
  // 첫 화면
  pageTitle:['마음동화책방 도서관','Heart Storybook Library','Biblioteca de Cuentos del Corazón'],
  opening:['책방 문을 열고 있어요','Opening the library door…','Abriendo la puerta de la biblioteca…'],
  kicker:['마음을 읽는 작은 도서관','A little library where we read hearts','Una pequeña biblioteca donde leemos corazones'],
  welcome:['여기서는, 마음도 쉬어가요.','Here, your heart can rest too.','Aquí, el corazón también descansa.'],
  gateLabel:['두 갈래 대문','Two doors','Dos puertas'],
  gateGrandmaArt:['할머니가 아이들에게 그림책을 읽어 주는 그림','Picture of Grandma reading a picture book to children','Dibujo de la abuela leyéndoles un libro ilustrado a unos niños'],
  gateGrandpaArt:['할아버지가 라디오 곁에서 아이들과 소리를 듣는 그림','Picture of Grandpa listening to sounds with children by the radio','Dibujo del abuelo escuchando sonidos con unos niños junto a la radio'],
  sameDay:['같은 하루, 다른 마음','One Day, Different Hearts','Un día, distintos corazones'],
  sameDaySub:['할머니가 읽어 주는 이야기','Stories Grandma reads','Cuentos que lee la abuela'],
  heartSound:['마음의 소리','Sounds in My Heart','Sonidos en mi corazón'],
  heartSoundSub:['할아버지와 듣는 소리','Sounds with Grandpa','Sonidos con el abuelo'],
  gateHint:['할머니, 할아버지, 놀이터 중 하나를 눌러 들어가요','Pick Grandma, Grandpa or the playground to go in','Elige a la abuela, al abuelo o el patio de juegos para entrar'],
  playground:['마음 놀이터','Heart Playground','Patio de Juegos del Corazón'],
  playgroundSub:['함께 도와주는 놀이','Games where we help together','Juegos para ayudar juntos'],
  playgroundGateArt:['할머니와 할아버지가 소파에 나란히 앉아 웃고, 아이들이 공, 왕관, 하키 스틱, 손거울을 들고 노는 그림','Grandma and Grandpa sit side by side on the sofa, smiling, while children play with a ball, a crown, a hockey stick and a hand mirror','La abuela y el abuelo sonríen sentados juntos en el sofá, mientras los niños juegan con una pelota, una corona, un palo de hockey y un espejo de mano'],
  playgroundArt:['할머니와 할아버지가 지켜보는 가운데 아이들이 둥근 탁자에 둘러앉아 그림 카드를 고르는 놀이방 그림','A playroom where children sit around a round table picking picture cards while Grandma and Grandpa watch','Un cuarto de juegos donde los niños eligen tarjetas con dibujos alrededor de una mesa redonda, mientras la abuela y el abuelo miran'],
  playgroundIntro:['오늘은 누구를 도와줄까요?','Who will we help today?','¿A quién vamos a ayudar hoy?'],
  playgroundShelf:['놀이 책장','Game Shelf','Estante de juegos'],
  playgroundShelfSub:['어떻게 도와줄지 고르고, 말하고, 고마운 마음을 나눠요','Choose how to help, say it out loud and share a thank-you','Elige cómo ayudar, dilo en voz alta y comparte un gracias'],
  playgroundSoon:['도움이 필요한 친구들이 곧 이 책장에 찾아올 거예요. 조금만 기다려 주세요!','Friends who need a little help are coming to this shelf soon. Please wait just a little!','Muy pronto llegarán a este estante amigos que necesitan ayuda. ¡Espera un poquito!'],
  gateBack:['← 대문으로','← Back to the doors','← Volver a las puertas'],
  sameDayArt:['할머니가 읽어 주는 책을 아이들이 강아지, 고양이와 함께 듣는 따뜻한 거실 그림','A cozy living room where children, a dog and a cat listen to Grandma read a book','Una sala acogedora donde unos niños, un perro y un gato escuchan a la abuela leer un libro'],
  sameDayIntro:['같은 이야기도 다른 마음으로 읽으면 달라져요.','The same story feels different when you read it from another point of view.','Un mismo cuento se siente distinto cuando lo lees desde otro punto de vista.'],
  childShelf:['아이 마음 책장','Stories from a Child’s Heart','Cuentos desde el corazón de un niño'],
  childShelfSub:['마음이 가는 표지를 누르면 바로 첫 장이 열려요','Choose a cover you like, and the first page opens right away','Elige la portada que más te guste y la primera página se abrirá enseguida'],
  adultShelf:['어른 마음 책장','어른 마음 책장','어른 마음 책장'],
  taleShelf:['전래동화, 다시 펼쳐보기','Old Tales, Opened Again','Cuentos de siempre, otra vez'],
  taleShelfSub:['만약 이랬다면 어땠을까? 마음을 알아주는 작은 선택이 슬픈 결말에 따뜻한 새 길을 열어요','What If the Story Changed? When someone’s feelings are understood, one small choice can lead a sad ending down a warm new path.','¿Y si el cuento cambiara? Cuando alguien comprende lo que otro siente, una pequeña decisión puede llevar un final triste por un camino nuevo y cálido.'],
  taleLater:['이 두 책은 지금은 원래 책방의 읽기 화면으로 열려요.','For now, these two books open in our older reading pages.','Por ahora, estos dos libros se abren en nuestras páginas de lectura anteriores.'],
  taste:['맛보기','Try it','Pruébalo'],
  keysTaste:['마음 열쇠 알아보기','Meet the Heart Keys','Conoce las llaves del corazón'],
  keysTasteSub:['표정, 행동, 말 열쇠로 마음을 살펴봐요','Use the face key, the action key and the words key to notice how someone feels','Usa la llave de la cara, la llave de las acciones y la llave de las palabras para descubrir lo que alguien siente'],
  soundArt:['할아버지와 아이들이 따뜻한 방에서 라디오 음악을 함께 듣는 그림','Grandpa and children listening to music on the radio together in a cozy room','El abuelo y unos niños escuchan juntos música en la radio, en un cuarto acogedor'],
  soundIntro:['오늘은 어떤 소리를 만나볼까요?','What sounds will we meet today?','¿Qué sonidos vamos a descubrir hoy?'],
  storySound:['이야기 속 소리 탐험','이야기 속 소리 탐험','이야기 속 소리 탐험'],
  listening:['소리로 헤아리는 마음','Listening Hearts','Corazones que escuchan'],
  listeningSub:['소리에 귀를 기울이고, 동물과 식물의 마음을 상상해요.','Listen closely to sounds, and imagine how animals and plants feel.','Escucha con atención los sonidos e imagina lo que sienten los animales y las plantas.'],
  landscapeTaste:['소리로 떠올리는 풍경','Scenes Imagined Through Sound','Paisajes que imaginamos con sonidos'],
  landscapeTasteSub:['눈을 감고 들으며 어떤 풍경인지 떠올려 봐요','Close your eyes, listen, and picture the place','Cierra los ojos, escucha e imagina qué lugar es'],
  readBook:['{t} 읽기','Read {t}','Leer {t}'],
  comingSoon:['곧 옮겨 와요','Coming soon','Muy pronto'],
  comingSoonToast:['이 책은 곧 새 책장으로 옮겨 와요. 지금은 「아직 남겨 둔 의자」를 먼저 펼쳐 볼 수 있어요.','This book is coming to the new shelf soon.','Este libro llegará muy pronto al nuevo estante.'],
  pagerLabel:['{t} 쪽 넘기기','Turn the pages: {t}','Pasar las páginas: {t}'],
  pagerPrev:['앞쪽','Previous','Anterior'],
  pagerNext:['뒤쪽','Next','Siguiente'],
  frogTitle:['청개구리의 무거운 마음','Little Frog’s Heavy Heart','El corazón pesado de la ranita'],
  frogFrom:['원작: 한국 청개구리 설화','From a Korean folktale','De un cuento tradicional coreano'],
  hanselTitle:['헨젤과 그레텔의 두근거리는 마음','Hansel and Gretel’s Fluttering Hearts','Los corazones inquietos de Hansel y Gretel'],
  hanselFrom:['원작: 독일 전래동화 · 그림 형제','From a German folktale · Brothers Grimm','De un cuento alemán · Hermanos Grimm'],
  shermanTitle:['거인 나무와 떠나는 시간 여행','A Time Journey with the Giant Tree','Un viaje en el tiempo con el árbol gigante'],
  shermanPlace:['첫 번째 이야기 · 나무','First story · Tree','Primer cuento · Árbol'],
  // 읽기 화면
  readTitle:['책 읽기','Reading','Lectura'],
  backShelf:['← 책장','← Bookshelf','← Estante'],
  sizeLabel:['글자 크기 바꾸기','Change text size','Cambiar el tamaño de la letra'],
  soundLabel:['책장 넘기는 소리','Page-turning sound','Sonido al pasar la página'],
  turnLabel:['책장 넘기기','Turn the page','Pasar la página'],
  prevPage:['← 앞 장','← Back','← Anterior'],
  nextPage:['다음 장 →','Next →','Siguiente →'],
  lastPage:['마지막 장','Last page','Última página'],
  guideClose:['마음 열쇠 안내 닫기','Close the heart key guide','Cerrar la guía de las llaves del corazón'],
  guideTitle:['마음 열쇠가 뭐예요?','What are heart keys?','¿Qué son las llaves del corazón?'],
  guideFaceKey:['표정 열쇠','Face key','Llave de la cara'],
  guideFace:['눈·입·눈썹에 나타난 모습을 살펴봐요.','Look at the eyes, the mouth and the eyebrows.','Mira los ojos, la boca y las cejas.'],
  guideActionKey:['행동 열쇠','Action key','Llave de las acciones'],
  guideAction:['손짓·몸짓과 무엇을 했는지 살펴봐요. 냄새를 맡거나 음식을 맛보는 모습도 행동이에요.','Look at how someone moves their hands and body, and what they did. Smelling something or tasting food is an action too.','Mira cómo alguien mueve las manos y el cuerpo, y lo que hizo. Oler algo o probar comida también es una acción.'],
  guideWordsKey:['말 열쇠','Words key','Llave de las palabras'],
  guideWords:['무슨 말을 했는지, 어떤 목소리로 말했는지 들어봐요.','Listen to what someone said and how their voice sounded.','Escucha lo que dijo alguien y cómo sonaba su voz.'],
  guideAll:['동화에서는 모두 마음 열쇠라고 불러요. 종류를 맞히지 않아도 괜찮아요. 찾은 모습을 보고 그 사람의 이야기를 들어보세요.','In the stories, we call them all heart keys. You don’t have to guess which kind it is. Look at what you found, and listen to that person’s story.','En los cuentos, a todas las llamamos llaves del corazón. No tienes que adivinar de qué tipo es. Mira lo que encontraste y escucha la historia de esa persona.'],
  guideSoft:['마음을 꼭 맞히는 답은 아니에요. 다른 마음일 수도 있다는 틈을 남겨요.','A heart key isn’t the one right answer about a feeling. We leave room for the feeling to be something else.','Una llave del corazón no es la única respuesta correcta sobre un sentimiento. Dejamos espacio para que pueda ser otro sentimiento.'],
  guideRead:['책 읽으러 가기','Go read the book','Ir a leer el libro'],
  guideMore:['그림으로 함께 배워보기 →','Learn more with pictures →','Aprende más con dibujos →'],
  picAlt:['{t} 장면 그림','Picture: {t}','Ilustración: {t}'],
  keyLabel:['마음 열쇠 {n}','Heart key {n}','Llave del corazón {n}'],
  keyHelp:['🔑 마음 열쇠가 뭐예요?','🔑 What are heart keys?','🔑 ¿Qué son las llaves del corazón?'],
  keyHint:['그림 속 반짝이는 열쇠를 누르면, 보이는 모습이 한 줄로 열려요. 마음을 맞히지 않아도 괜찮아요.','Tap a sparkling key in the picture to see one line about what’s there. You don’t have to guess the feeling.','Toca una llave brillante en el dibujo y verás una línea sobre lo que hay ahí. No tienes que adivinar el sentimiento.'],
  chap:['{n}장 · {who}의 이야기','Page {n} · {Who}’s story','Página {n} · La historia de {who}'],
  againTitle:['{who}의 자리에서 다시 읽기','Read again from {who}’s point of view','Leer otra vez desde el punto de vista de {who}'],
  againSub:['같은 하루를 {who}의 마음으로 처음부터 만나요.','Go back to the start of the same day and see it through {who}’s eyes.','Vuelve al comienzo del mismo día y míralo con los ojos de {who}.'],
  endLabel:['다 읽었어요','Finished reading','Terminaste de leer'],
  endAsk:['이제 무엇을 해 볼까요?','What would you like to do next?','¿Qué quieres hacer ahora?'],
  share:['마음 건네보기','Sharing My Heart','Compartir lo que siento'],
  shareSub:['이야기 속 인물이 되어 내 마음을 전해 봐요.','Become someone in the story and share how you feel.','Conviértete en alguien del cuento y comparte lo que sientes.'],
  backToShelf:['책장으로 돌아가기','Back to the bookshelf','Volver al estante'],
  sizeToast:[['작은 글씨로 바꿨어요','보통 글씨로 바꿨어요','큰 글씨로 바꿨어요'],['The text is small now.','The text is medium now.','The text is large now.'],['Ahora la letra es pequeña.','Ahora la letra es mediana.','Ahora la letra es grande.']],
  soundOn:['책장 넘기는 소리를 켰어요','The page-turning sound is on.','El sonido al pasar la página está activado.'],
  soundOff:['책장 넘기는 소리를 껐어요','The page-turning sound is off.','El sonido al pasar la página está desactivado.']
 };
 const li=LANGS.indexOf(lang);
 // t('key',{t:..,n:..,who:..}) — {Who} 는 첫 글자를 크게 써요.
 function t(key,vars){
  const row=T[key];if(!row)return key;let s=row[li];if(typeof s!=='string')return s;
  if(vars)s=s.replace(/\{(\w+)\}/g,(m,k)=>{const lower=k.toLowerCase(),v=vars[k]!==undefined?vars[k]:vars[lower];if(v===undefined)return m;const str=String(v);return k!==lower?str.charAt(0).toUpperCase()+str.slice(1):str;});
  return s;
 }
 // data-t="키" → 글자, data-t-aria → aria-label, data-t-alt → alt (한국어는 HTML 글자를 그대로 둬요)
 function apply(root){
  if(lang==='ko')return;
  (root||document).querySelectorAll('[data-t]').forEach(el=>{el.textContent=t(el.dataset.t);});
  (root||document).querySelectorAll('[data-t-aria]').forEach(el=>{el.setAttribute('aria-label',t(el.dataset.tAria));});
  (root||document).querySelectorAll('[data-t-alt]').forEach(el=>{el.setAttribute('alt',t(el.dataset.tAlt));});
 }
 // 다른 페이지로 가는 주소에 지금 언어를 붙여요(#은 그대로 남아요).
 function link(path,base){
  try{const u=new URL(path,base||location.href);u.searchParams.set('lang',lang);return u.href;}catch(e){return path;}
 }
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
  const items=[['shelf',t('dockShelf'),link('index.html#same-day')],['room',t('dockRoom'),link(site+'livingroom/room/')],['mail',t('dockMail'),link(site+'mailbox.html')],['home',t('dockHome'),link(site+'index.html')]];
  const nav=document.createElement('nav');nav.className='dock';nav.setAttribute('aria-label',t('dockLabel'));
  nav.innerHTML=items.map(([k,label,href])=>`<a href="${href}"${k===current?' aria-current="page"':''}>${icons[k]}<span>${label}</span></a>`).join('');
  document.body.append(nav);
 }
 // 12-23: 언어 단추 — 책방의 다른 쪽과 같은 갈색 둥근 띠예요. 고르면 주소에 ?lang= 을 담아 다시 열고, # 자리는 그대로 지켜요.
 function picker(where,opts){
  const label=document.createElement('label');label.className='lang-pill'+(opts&&opts.compact?' compact':'');
  label.innerHTML=`<span class="lang-word">${t('langWord')}</span><select aria-label="${t('langWord')}"><option value="ko" lang="ko">한국어</option><option value="en" lang="en">English</option><option value="es" lang="es">Español</option></select>`;
  const sel=label.querySelector('select');sel.value=lang;
  // 읽기 화면 위 띠가 좁은 휴대전화에서는 짧은 이름(KO·EN·ES)으로 보여 줘요. 책 제목 자리가 남도록요.
  if(opts&&opts.compact&&window.matchMedia&&matchMedia('(max-width:520px)').matches){const short={ko:'KO',en:'EN',es:'ES'};[...sel.options].forEach(o=>{o.title=o.textContent;o.textContent=short[o.value];});}
  sel.addEventListener('change',()=>{
   const v=sel.value;if(!LANGS.includes(v)||v===lang)return;
   try{localStorage.setItem('heart-language',v);}catch(e){}
   const u=new URL(location.href);u.searchParams.set('lang',v);location.assign(u.href);
  });
  if(opts&&opts.before)where.insertBefore(label,opts.before);else where.append(label);
  return label;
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
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const sealFont=lang==='ko'?'Gamja Flower,sans-serif':'Patrick Hand,Nunito,sans-serif';
 const sealSvg=(date)=>`<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="#c4553f" stroke-width="5" opacity=".85"/><circle cx="60" cy="60" r="43" fill="none" stroke="#c4553f" stroke-width="1.6" opacity=".7"/><text x="60" y="58" text-anchor="middle" font-family="${sealFont}" font-size="25" fill="#c4553f">${esc(t('sealText'))}</text><text x="60" y="82" text-anchor="middle" font-family="${sealFont}" font-size="15" fill="#c4553f">${esc(date||'')}</text></svg>`;
 const today=()=>{const d=new Date();if(lang==='ko')return `${d.getMonth()+1}월 ${d.getDate()}일`;try{return d.toLocaleDateString(lang==='es'?'es-MX':'en-US',{month:'short',day:'numeric'});}catch(e){return `${d.getMonth()+1}/${d.getDate()}`;}};
 window.HSB={site,lang,t,apply,link,picker,store,dock,rustle,toast,sealSvg,today};
})();
