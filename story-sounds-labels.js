/* Labels shared by the sound shelves and the local story-sound prototype.
   12-23: 용어집에 맞추고 소리로 헤아리는 마음·거인 나무 이야기 이름을 더했어요. */
window.StorySoundRows = [
 ['할아버지와 아이들이 따뜻한 방에서 라디오 음악을 함께 듣고 있어요.','Grandpa and the children listen to music on the radio together in a cozy room.','El abuelo y los niños escuchan juntos música en la radio, en un cuarto acogedor.'],
 ['소리로 떠올리는 풍경','Scenes Imagined Through Sound','Paisajes que imaginamos con sonidos'],
 ['← 소리로 떠올리는 풍경으로','← Back to Scenes Imagined Through Sound','← Volver a Paisajes que imaginamos con sonidos'],
 ['소리로 떠올리는 풍경으로','Back to Scenes Imagined Through Sound','Volver a Paisajes que imaginamos con sonidos'],
 ['이야기 속 소리 탐험','Exploring Sounds in a Story','Explorar los sonidos de un cuento'],
 ['오늘은 어떤 소리를 만나볼까요?','Which sounds shall we meet today?','¿Qué sonidos vamos a descubrir hoy?'],
 ['소리만 듣고 풍경을 떠올리거나, 이야기 속 장면을 살펴보세요.','Listen to a sound and imagine a scene, or explore the scenes in a story.','Escucha un sonido e imagina un paisaje, o explora las escenas de un cuento.'],
 ['소리를 듣고 각자의 기억과 풍경을 상상해요.','Listen and imagine your own memories and scenes.','Escucha e imagina tus propios recuerdos y paisajes.'],
 ['장면을 보고 소리를 들으며, 다음 그림에서 새로운 단서를 발견해요.','Look, listen, and discover new clues in the next picture.','Mira, escucha y descubre nuevas pistas en la siguiente imagen.'],
 ['소리 풍경 만나기','Explore the sound scenes','Descubrir los paisajes sonoros'],
 ['이야기 책장 열기','Open the story shelf','Abrir la estantería de cuentos'],
 ['마음의 소리로','Back to Sounds in My Heart','Volver a Sonidos en mi corazón'],
 ['소리로 헤아리는 마음','Listening Hearts','Corazones que escuchan'],
 ['동물과 식물의 곁에서 듣고, 다른 마음을 상상해요.','Listen beside animals and plants, and imagine how others feel.','Escucha junto a los animales y las plantas, e imagina lo que sienten otros.'],
 ['거인 나무와 떠나는 시간 여행','A Time Journey with the Giant Tree','Un viaje en el tiempo con el árbol gigante'],
 ['할아버지와 듣는 소리','Sounds with Grandpa','Sonidos con el abuelo'],
 ['헨젤과 그레텔, 마녀의 집에서 들리는 소리','Hansel and Gretel: Sounds in the Witch’s House','Hansel y Gretel: los sonidos de la casa de la bruja'],
 ['커튼 뒤에서 무슨 소리가 들릴까요? 그림을 펼치며 함께 살펴봐요.','What can you hear behind the curtain? Open the pictures and explore.','¿Qué se oye detrás de la cortina? Despliega las imágenes y explora.'],
 ['소리 탐험 시작하기','Start exploring','Comenzar la exploración'],
 ['잠깐 듣고, 상상하고, 그림을 펼쳐요. 정답이나 점수는 없어요.','Listen, imagine, and open the next picture. There are no scores or right-or-wrong judgments.','Escucha, imagina y despliega la siguiente imagen. No hay puntos ni respuestas que se juzguen correctas o incorrectas.']
];
window.storySoundTranslate = (value, language) => {
 const i=language==='en'?1:language==='es'?2:0;let text=String(value);
 for(const row of [...window.StorySoundRows].sort((a,b)=>b[0].length-a[0].length)){
  for(const label of row)if(text.includes(label)){text=text.split(label).join(row[i]);break;}
 }
 return text;
};
if(window.heartTranslate){const old=window.heartTranslate;window.heartTranslate=value=>old(window.storySoundTranslate(value,window.heartLanguage()));window.applyHeartLanguage?.();}
