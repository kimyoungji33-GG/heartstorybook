(() => {
  'use strict';

  if (roomSettings.reading) {
    for (const id of ['shelf-room-template', 'shelf-dialog-template']) {
      const template = document.getElementById(id);
      template.after(template.content.cloneNode(true));
    }
  }

  const rows = [
    ['언어', 'Language', 'Idioma'],
    ['음소거', 'Mute', 'Silenciar'],
    ['인사하기', 'Say hello', 'Saludar'],
    ['라디오', 'Radio', 'Radio'],
    ['오늘의 마음 날씨', 'Today’s Heart Weather', 'El clima de mi corazón hoy'],
    ['날씨를 누르면 어울리는 소리가 나요.', 'Tap a weather to hear a sound that goes with it.', 'Toca un clima para escuchar un sonido que va con él.'],
    ['맑음', 'Sunny', 'Soleado'],
    ['흐림', 'Cloudy', 'Nublado'],
    ['비', 'Rain', 'Lluvia'],
    ['눈', 'Snow', 'Nieve'],
    ['닫기', 'Close', 'Cerrar'],
    ['첫 화면', 'Home', 'Inicio'],
    ['홈페이지 첫 화면으로', 'Go to the home page', 'Ir a la página de inicio'],
    ['마음동화책방', 'Heart Storybook Library', 'Biblioteca de Cuentos del Corazón'],
    ['마음동화책방 · 새 책방', 'Heart Storybook Library · Living room', 'Biblioteca de Cuentos del Corazón · Sala'],
    ['마음동화책방 새 책방', 'Living room of the Heart Storybook Library', 'Sala de la Biblioteca de Cuentos del Corazón'],
    ['햇살이 드는 책방', 'A sunlit reading room', 'Una sala de lectura soleada'],
    ['벽난로와 안락의자, 바닥 방석이 있는 책방', 'A cozy reading room with a fireplace, armchairs, and a floor cushion', 'Una acogedora sala de lectura con chimenea, sillones y un cojín de piso'],
    ['바닥 방석', 'Floor cushion', 'Cojín de piso'],
    ['감 먹기', 'Eat a persimmon', 'Comer un caqui'], // 12-02 Claude
    ['탁자 위 감, 감 먹기', 'Persimmons on the table, eat a persimmon', 'Caquis en la mesa, comer un caqui'],
    ['작은 탁자', 'Small table', 'Mesa pequeña'],
    ['{name}에 앉기', 'Sit on the {name}', 'Sentarse en el {name}'],
    ['앉아 있는 {name}', 'Sitting on the {name}', 'Estás en el {name}'],
    ['{name}에 앉았어요.', 'You sat on the {name}.', 'Te sentaste en el {name}.'],
    ['{name}에서 일어났어요.', 'You got up from the {name}.', 'Te levantaste del {name}.'],
    ['바닥을 누르면 걸어요. 바닥 방석에 앉아 보세요.', 'Tap the floor to walk. Try sitting on the floor cushion.', 'Toca el piso para caminar. Intenta sentarte en el cojín de piso.'],
    ['원하는 만큼 쉬어 가세요.', 'Rest here as long as you like.', 'Descansa aquí el tiempo que quieras.'],
    ['책을 들었어요. 바닥 방석에 앉아 펼쳐 보세요.', 'You picked up a book. Sit on the floor cushion to open it.', 'Tomaste un libro. Siéntate en el cojín de piso para abrirlo.'],
    ['동화 펼치기를 누르면 이야기가 열려요.', 'Tap “Open the story” to start reading.', 'Toca “Abrir el cuento” para empezar a leer.'],
    ['일어나기', 'Stand up', 'Levantarse'],
    ['동화 펼치기', 'Open the story', 'Abrir el cuento'],
    ['아바타 고르기', 'Choose a character', 'Elegir un personaje'],
    ['움직임 줄이기가 켜져 있어요', 'Reduced motion is on', 'El movimiento reducido está activado'],
    ['성인 남자', 'Man', 'Hombre'],
    ['성인 여자', 'Woman', 'Mujer'],
    ['어린 소녀', 'Girl', 'Niña'],
    ['어린 소년', 'Boy', 'Niño'],
    ['아바타 그림을 불러오지 못했어요. 페이지를 새로고침해 보세요.', 'The characters didn’t load. Try refreshing the page.', 'No se pudieron cargar los personajes. Intenta recargar la página.'],
    ['할아버지', 'Grandpa', 'Abuelo'],
    ['할머니', 'Grandma', 'Abuela'],
    ['모모', 'Momo', 'Momo'],
    ['세미', 'Semi', 'Semi'],
    ['마음의 소리, 같이 들어 볼까?', 'Shall we listen to Sounds in My Heart together?', '¿Escuchamos juntos Sonidos en mi corazón?'],
    ['왔니. 이야기 하나 같이 볼까?', 'You’re here! Shall we read a story together?', '¡Ya llegaste! ¿Leemos un cuento juntos?'],
    ['곧 열려요.', 'It will open soon.', 'Se abrirá muy pronto.'],
    ['이야기 속 마음을 찾는 열쇠가 있다냥. 같이 알아볼까냥?', 'Stories have heart keys that help you find feelings, meow! Want to find out about them together? Meow!', 'Los cuentos tienen llaves del corazón que ayudan a descubrir lo que sienten los personajes, ¡miau! ¿Las conocemos juntos? ¡Miau!'],
    ['소리로 떠올리는 풍경', 'Scenes Imagined Through Sound', 'Paisajes que imaginamos con sonidos'],
    ['이야기 속 소리 탐험', 'Explore the sounds in a story', 'Explora los sonidos de un cuento'],
    ['소리로 헤아리는 마음', 'Listening Hearts', 'Corazones que escuchan'],
    ['같은 하루, 다른 마음', 'One Day, Different Hearts', 'Un día, distintos corazones'],
    ['만약 이랬다면 어땠을까', 'What If the Story Changed?', '¿Y si el cuento cambiara?'],
    ['마음열쇠 알아보기', 'Meet the Heart Keys', 'Conoce las llaves del corazón'],
  ];
  if (roomSettings.reading) rows.push(
    ['새 책방 책장', 'Living room bookshelf', 'Estantería de la sala'],
    ['책장 가까이 보기', 'Take a closer look at the bookshelf', 'Mirar la estantería de cerca'],
    ['서가에서 읽을 수 있어요', 'You can read this book in the Library.', 'Puedes leer este libro en la Biblioteca.'],
    ['새 책방으로 돌아가기', 'Return to the living room', 'Volver a la sala'],
    ['임시', 'Temporary', 'Temporal'],
    ['책 돌려놓기', 'Put the book back', 'Devolver el libro'],
    ['어른 동화', 'Stories for adults', 'Cuentos para adultos'],
    ['아이 동화', 'Stories for children', 'Cuentos para niños'],
    ['아직 남겨 둔 의자', 'Room on the Bench', 'Un sitio en el banco'],
    ['접어 둔 소매 한 뼘', 'A Fold in the Sleeve', 'Un pliegue en la manga'],
    ['엄마가 고른 오늘의 꽃', 'The Flowers Mum Chose Today', 'Las flores que mamá eligió hoy'],
    ['빨간 표시 옆의 한마디', 'A Word Beside the Red Marks', 'Una frase junto a las marcas rojas'],
    ['생일날, 두 개의 잔', 'Two Cups on a Birthday', 'Dos tazas en un cumpleaños'],
    ['마지막 한 조각은 누구에게?', 'Who Is the Last Piece For?', '¿Para quién es el último trocito?'],
    ['작은 손에 담긴 따뜻한 빵', 'Warm Bread in Little Hands', 'Pan tibio en manos pequeñas'],
    ['문 뒤에 숨겨 둔 별', 'The Star Behind the Door', 'La estrella detrás de la puerta'],
    ['노란 공이 기다려 준 날', 'The Day the Yellow Ball Waited', 'El día que la pelota amarilla esperó'],
    ['삐뚤빼뚤, 우리의 별', 'Our Wonderfully Wobbly Stars', 'Nuestras estrellas un poquito torcidas'],
    ['{title} 표지', 'Cover of {title}', 'Portada de {title}']
  );
  const translations = new Map(rows.map(([ko, en, es]) => [ko, {en, es}]));

  const picker = document.getElementById('room-language');
  const url = new URL(location.href);
  const supported = ['ko', 'en', 'es'];
  let stored;
  try { stored = localStorage.getItem('heart-language'); } catch {}
  const requested = url.searchParams.get('lang');
  let language = supported.includes(requested) ? requested : supported.includes(stored) ? stored : 'ko';

  function text(korean, values = {}) {
    const translated = translations.get(korean)?.[language] || korean;
    return translated.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
  }

  function bind(element, korean, attribute) {
    element.dataset[attribute === 'aria-label' ? 'roomAria' : 'roomText'] = korean;
    if (attribute) element.setAttribute(attribute, text(korean));
    else element.textContent = text(korean);
  }

  function update() {
    document.documentElement.lang = language;
    document.title = text('마음동화책방 · 새 책방');
    picker.value = language;
    document.getElementById('room-home').href = 'https://kimyoungji33-gg.github.io/heartstorybook/index.html?lang=' + language;
    try { localStorage.setItem('heart-language', language); } catch {}
    document.querySelectorAll('[data-room-text]').forEach(el => { el.textContent = text(el.dataset.roomText); });
    document.querySelectorAll('[data-room-aria]').forEach(el => el.setAttribute('aria-label', text(el.dataset.roomAria)));
    document.querySelector('.room-picture').alt = text('벽난로와 안락의자, 바닥 방석이 있는 책방');
  }

  window.roomLanguage = {
    text,
    bind,
    link(path) {
      const target = new URL(path, location.href);
      target.searchParams.set('lang', language);
      return target.href;
    }
  };

  picker.addEventListener('change', () => {
    language = picker.value;
    url.searchParams.set('lang', language);
    history.replaceState(history.state, '', url);
    update();
    document.dispatchEvent(new Event('roomlanguagechange'));
  });
  update();
})();
