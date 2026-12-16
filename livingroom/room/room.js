'use strict';

const element = id => document.getElementById(id);
const experience = element('experience');
const room = element('stage');
const avatar = element('avatar');
const poseBox = element('pose');
const spriteFrame = element('frame');
const sprite = element('sprite');
const bowSprite = element('bow-sprite');
const bowArt = {
  man: { x: 430, y: 1405, height: 1273 },
  woman: { x: 441, y: 1405, height: 1250 },
  girl: { x: 460, y: 1412, height: 1265 },
  boy: { x: 410, y: 1373, height: 1240 },
};
const seatedPose = element('seat-pose');
const seatedFrame = element('seat-frame');
const seatedSprite = element('seat-sprite');
const controls = element('controls');
const stand = element('stand');
const chair = element('chair');
const shelfDialog = element('shelf-dialog');
const visitors = element('visitors');
const hint = element('hint');
const status = element('status');
const roomText = window.roomLanguage.text;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stillMotion = () => reducedMotion.matches || experience.classList.contains('motion-still');
const avatarWarmth = Math.max(0, Math.min(2, Number(experience.dataset.avatarWarmth) || 0));

const storeKey = 'heartstorybook-newroom-copy-v1';
const entrance = { x: 92, y: 83 };
const roomArtSize = { width: 1920, height: 1080 };
// Lap anchors are in seated-sprite pixels, before scaling and mirroring.
const lapBookDefaults = {
  man: { x: 110, y: 234, width: 131 },
  woman: { x: 109, y: 231, width: 122 },
  girl: { x: 137, y: 255, width: 124 },
  boy: { x: 125, y: 251, width: 120 },
};
const seats = {
  window: {
    id: 'cushion',
    label: '바닥 방석',
    button: 'chair',
    surface: { left: 1225, right: 1390 },
    approach: { x: 68.1, y: 63.5 },
    contact: { x: 1308, y: 566 },
    childInset: { x: -3, y: -4 },
    facing: -1,
  },
};
const hearth = { centerX: 10.5, approach: { x: 13.4, y: 66.5 }, right: 21.5, top: 17, bottom: 60.5 };
const navigation = window.makeRoomNavigation(room, () => window.roomFamily.blockers());
const { floor, distance } = navigation;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const mix = (a, b, t) => a + (b - a) * t;
const interpolate = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });

function readVisit() {
  try { return JSON.parse(localStorage.getItem(storeKey)) || {}; }
  catch { return {}; }
}

const saved = readVisit();
let position = saved.position && navigation.valid(saved.position, navigation.blockers(0)) ? saved.position : entrance;
let listenerPosition = position;
let lastStanding = position;
let direction = saved.direction === 1 ? 1 : -1;
let mode = 'idle';
let visitor;
let frameNumber = 0;
let walkCycleFrame = 0;
let walkSway = 0;
let walkHeading = direction === 1 ? 0 : Math.PI;
let walkFacing = direction;
let walkBob = 0;
let walkingPath = [];
let walkRevision = 0;
// Add an avatar id with carry and reading paths. Turning and walking frames are optional.
// Fit larger source art inside the avatar's existing pose frame when needed.
const readingSprites = {
  girl: {
    poses: {
      carry: 'images/reading-samples/carry_stand_girl.webp',
      reading: 'images/reading-samples/reading_sit_girl_a.webp',
      turning: 'images/reading-samples/reading_sit_girl_b.webp',
      stride: 'images/reading-samples/carry_walk_girl_1.webp',
      passing: 'images/reading-samples/carry_walk_girl_2.webp',
    },
    // 12-03: 걷기 3·4번 그림이 생겨서 다른 사람처럼 4장으로 걸어요(그림이 하나라도 없으면 예전 2장).
    walkCycle: [1, 2, 3, 4].map(step => 'images/reading-samples/carry_walk_girl_' + step + '.webp'),
    walkFrame: { width: 213, height: 373 },
  },
  boy: {
    poses: {
      carry: 'images/reading-samples/carry_stand_boy.webp',
      reading: 'images/reading-samples/reading_sit_boy_a.webp',
      turning: 'images/reading-samples/reading_sit_boy_b.webp',
    },
    walkCycle: [1, 2, 3, 4].map(step => 'images/reading-samples/walk_boy_' + step + '.webp'),
    walkFrame: { width: 228, height: 373 },
    fit: {
      carry: { width: 820, height: 1918, scale: .198, x: -2, y: 1 },
      reading: { width: 890, height: 1767, scale: .211, x: 0, y: -1 },
      turning: { width: 890, height: 1767, scale: .211, x: 0, y: -1 },
    },
  },
  man: {
    poses: {
      carry: 'images/reading-samples/carry_stand_man.webp',
      reading: 'images/reading-samples/reading_sit_man_a.webp',
      turning: 'images/reading-samples/reading_sit_man_b.webp',
    },
    walkCycle: [1, 2, 3, 4].map(step => 'images/reading-samples/walk_man_' + step + '.webp'),
    walkFrame: { width: 1080, height: 2095, baseline: 2021 },
    fit: {
      carry: { width: 750, height: 2095, scale: .195, x: -5, y: 0 },
      reading: { width: 889, height: 1769, scale: .207, x: -7, y: -4 },
      turning: { width: 889, height: 1769, scale: .207, x: -7, y: -4 },
    },
  },
  woman: {
    poses: {
      carry: 'images/reading-samples/carry_stand_woman.webp',
      reading: 'images/reading-samples/reading_sit_woman_a.webp',
      turning: 'images/reading-samples/reading_sit_woman_b.webp',
    },
    walkCycle: [1, 2, 3, 4].map(step => 'images/reading-samples/walk_woman_' + step + '.webp'),
    walkFrame: { width: 1080, height: 2095, baseline: 2021 },
    fit: {
      carry: { width: 750, height: 2095, scale: .185, x: 4, y: -2 },
      reading: { width: 889, height: 1769, scale: .201, x: -9, y: -7 },
      turning: { width: 889, height: 1769, scale: .201, x: -9, y: -7 },
    },
  },
};
const readingArt = new Map();

// 감 먹기(persimmon) poses. Each avatar's carry/eating art shares the
// exact canvas size as its book-carry art, so the same fit works for both poses.
const persimmonSprites = {
  girl: {
    poses: {
      carry: 'images/reading-samples/carry_tray_girl.webp',
      eating: 'images/reading-samples/eating_persimmon_girl.webp',
      stride: 'images/reading-samples/carry_tray_walk_girl_1.webp',
      passing: 'images/reading-samples/carry_tray_walk_girl_2.webp',
    },
    walkCycle: [1, 2, 3, 4].map(step => 'images/reading-samples/carry_tray_walk_girl_' + step + '.webp'),
    walkFrame: { width: 213, height: 373 },
  },
  boy: {
    poses: {
      carry: 'images/reading-samples/carry_tray_boy.webp',
      eating: 'images/reading-samples/eating_persimmon_boy.webp',
    },
    walkCycle: [1, 2, 3, 4].map(step => 'images/reading-samples/carry_tray_walk_boy_' + step + '.webp'),
    walkFrame: { width: 228, height: 373 },
    fit: { width: 820, height: 1918, scale: .198, x: -2, y: 1 },
  },
  man: {
    poses: {
      carry: 'images/reading-samples/carry_tray_man.webp',
      eating: 'images/reading-samples/eating_persimmon_man.webp',
    },
    walkCycle: [1, 2, 3, 4].map(step => 'images/reading-samples/carry_tray_walk_man_' + step + '.webp'),
    walkFrame: { width: 1080, height: 2095, baseline: 2021 },
    fit: { width: 750, height: 2095, scale: .195, x: -5, y: 0 },
  },
  woman: {
    poses: {
      carry: 'images/reading-samples/carry_tray_woman.webp',
      eating: 'images/reading-samples/eating_persimmon_woman.webp',
    },
    walkCycle: [1, 2, 3, 4].map(step => 'images/reading-samples/carry_tray_walk_woman_' + step + '.webp'),
    walkFrame: { width: 1080, height: 2095, baseline: 2021 },
    fit: { width: 750, height: 2095, scale: .185, x: 4, y: -2 },
  },
};
const persimmonArt = new Map();
let persimmonStage = null; // null | 'carry' | 'eating'
// 군고구마도 감 쟁반 그림과 같은 크기의 그림(carry_sweetpotato_*, eating_sweetpotato_*)으로 바꿔 써요(Claude 추가, 2026-11-20).
let snackKind = 'persimmon';
function snackPath(path) {
  if (typeof path !== 'string') return path;
  if (snackKind === 'sweetPotato') {
    return path.replace('carry_tray_', 'carry_sweetpotato_').replace('eating_persimmon_', 'eating_sweetpotato_');
  }
  // 유자차는 감 대신 작은 찻잔이 놓인 쟁반 그림(carry_yuzutea_*)을 써요.
  if (snackKind === 'yuzuTea') return path.replace('carry_tray_', 'carry_yuzutea_').replace('eating_persimmon_', 'drink_yuzutea_');
  return path;
}
function preloadSnack(art) {
  if (!art) return;
  [art.carry, art.eating, art.stride, art.passing, ...(art.walkCycle || [])]
    .forEach(path => { if (typeof path === 'string') new Image().src = snackPath(path); });
}
let activeSeat = null;
let lastSeat = seats.window;
let seatProgress = 0;
let seatApproachFacing = 1;
let roomWidth = room.clientWidth;
let roomHeight = room.clientHeight;
let animationId;
let quietTimer;
let cueTimer;
let warmTimer;
let longPress;
let heldTarget;
let pressedAt;
let swallowClick = false;
let engaged = false;
let quiet = false;
let familyApproach = false;

function saveVisit() {
  try {
    localStorage.setItem(storeKey, JSON.stringify({
      visitor: visitor?.id, position: lastStanding, direction,
    }));
  } catch {
    // The room also works with browser storage disabled.
  }
}

const bookshelf = roomSettings.reading ? window.makeRoomBookshelf?.({
  room,
  artSize: roomArtSize,
  canBrowse: () => canReadBooks() && !familyApproach && !element('weather-dialog').open && ['idle', 'walking', 'seated'].includes(mode),
  visit: (destination, after) => {
    interact();
    const approach = () => walkTo(destination, null, false, () => {
      direction = 1;
      draw();
      if (!element('weather-dialog').open) after();
    });
    if (mode === 'seated') changeSeat(activeSeat, false, false, approach);
    else approach();
  },
  stillMotion,
  refresh: () => { draw(); showState(); },
}) : null;

const seatCheck = window.makeSeatCheck?.({
  artSize: roomArtSize,
  lapBookDefaults,
  draw: () => draw(),
  getValues: () => visitor ? {
    visitor,
    seat: activeSeat || lastSeat,
    child: visitor.height < .4,
    hasBook: bookshelf?.hasBook(),
    hasReadingArt: Boolean(readingArt.get(visitor.id)?.reading),
  } : null,
});

function seatGeometry(seat) {
  const child = visitor.height < .4;
  const contact = seatCheck?.chairPoint(seat, child) || {
    x: seat.contact.x + (child ? seat.childInset.x : 0),
    y: seat.contact.y + (child ? seat.childInset.y : 0),
  };
  const hip = seatCheck?.avatarHip(visitor, seat) || visitor.seatedHip;
  return { contact, hip };
}

function standHeight(at) {
  const depth = mix(.79, 1.06, clamp((at.y - floor.back) / (floor.front - floor.back), 0, 1));
  return baseStandingHeight() * depth;
}

function baseStandingHeight() {
  return roomHeight * visitor.height * .89;
}

function canReadBooks() {
  return readingArt.has(visitor?.id);
}

const readingArtLoads = new Set();
async function loadReadingArt(choice) {
  const config = readingSprites[choice.id];
  if (!bookshelf || !config?.poses.carry || !config.poses.reading || readingArtLoads.has(choice.id)) return;
  readingArtLoads.add(choice.id);
  const frames = {
    carry: choice.frames[0],
    reading: choice.frames[3],
    turning: choice.frames[3],
    stride: config.walkFrame,
    passing: config.walkFrame,
  };
  const entries = await Promise.all(Object.entries(config.poses).map(([pose, path]) => new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      const frame = config.fit?.[pose] ?? frames[pose];
      resolve(image.naturalWidth === frame?.width && image.naturalHeight === frame?.height ? [pose, path] : null);
    };
    image.onerror = () => resolve(null);
    image.src = path;
  })));
  if (entries.some(entry => !entry)) return;
  const art = { ...Object.fromEntries(entries), walkFrame: config.walkFrame, fit: config.fit };
  readingArt.set(choice.id, art);
  if (visitor === choice) draw();
  if (config.walkCycle) {
    const ready = await Promise.all(config.walkCycle.map(path => new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve(image.naturalWidth === config.walkFrame.width && image.naturalHeight === config.walkFrame.height);
      image.onerror = () => resolve(false);
      image.src = path;
    })));
    if (ready.every(Boolean)) {
      art.walkCycle = config.walkCycle;
      if (visitor === choice) draw();
    }
  }
}

const persimmonArtLoads = new Set();
async function loadPersimmonArt(choice) {
  const config = persimmonSprites[choice.id];
  if (!config || persimmonArtLoads.has(choice.id)) return;
  persimmonArtLoads.add(choice.id);
  const standing = config.fit ?? choice.frames[0];
  const frames = { carry: standing, eating: standing, stride: config.walkFrame, passing: config.walkFrame };
  const entries = await Promise.all(Object.entries(config.poses).map(([pose, path]) => new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      const frame = frames[pose];
      resolve(image.naturalWidth === frame?.width && image.naturalHeight === frame?.height ? [pose, path] : null);
    };
    image.onerror = () => resolve(null);
    image.src = path;
  })));
  if (entries.some(entry => !entry)) return;
  const art = { ...Object.fromEntries(entries), fit: config.fit, walkFrame: config.walkFrame };
  persimmonArt.set(choice.id, art);
  if (visitor === choice) draw();
  if (config.walkCycle) {
    const ready = await Promise.all(config.walkCycle.map(path => new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve(image.naturalWidth === config.walkFrame.width && image.naturalHeight === config.walkFrame.height);
      image.onerror = () => resolve(false);
      image.src = path;
    })));
    if (ready.every(Boolean)) {
      art.walkCycle = config.walkCycle;
      if (visitor === choice) draw();
    }
  }
}

function paintFrame(frameElement, imageElement, frame, scale, anchor, poseArt, fit) {
  const image = poseArt || visitor.atlasSrc || 'images/' + visitor.atlas + '.webp';
  if (imageElement.getAttribute('src') !== image) imageElement.src = image;
  imageElement.style.width = (fit ? fit.width * fit.scale : poseArt ? frame.width : 1024) * scale + 'px';
  imageElement.style.height = (fit ? fit.height * fit.scale : poseArt ? frame.height : 1536) * scale + 'px';
  imageElement.style.left = (poseArt ? fit?.x ?? 0 : -frame.x) * scale + 'px';
  imageElement.style.top = (poseArt ? fit?.y ?? 0 : -frame.y) * scale + 'px';
  frameElement.style.width = frame.width * scale + 'px';
  frameElement.style.height = frame.height * scale + 'px';
  frameElement.style.left = -anchor.x * scale + 'px';
  frameElement.style.top = -anchor.y * scale + 'px';
}

function positionPose(box, point, facing, opacity, lean = 0, height = 1) {
  box.style.left = point.x + 'px';
  box.style.top = point.y + 'px';
  box.style.transform = 'rotate(' + lean + 'deg) scale(' + facing + ',' + height + ')';
  box.style.opacity = opacity;
}

function smooth(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

function drawChairPose(standingHeight, geometry, art) {
  const standing = visitor.frames[0];
  const sitting = visitor.frames[3];
  const standScale = standingHeight / standing.height;
  // Match the standing sprite at the cushion's fixed approach point.
  const sitScale = standHeight(activeSeat.approach) / standing.height;
  const standingHip = visitor.standingHip;
  const facingOffset = mix(seatApproachFacing, activeSeat.facing, smooth(seatProgress / .28));
  const start = {
    x: (standingHip.x - standing.width / 2) * standScale * facingOffset,
    y: (standingHip.y - standing.height) * standScale,
  };
  const target = {
    x: (geometry.contact.x / roomArtSize.width - position.x / 100) * roomWidth,
    y: (geometry.contact.y / roomArtSize.height - position.y / 100) * roomHeight,
  };
  const shift = smooth((seatProgress - .16) / .84);
  const blend = smooth((seatProgress - .42) / .29);
  const hip = interpolate(start, target, shift);
  const lean = Math.sin(Math.PI * shift) * -7;
  paintFrame(spriteFrame, sprite, standing, standScale, standingHip, art?.carry, art?.fit?.carry);
  const readingPose = bookshelf?.isTurning() && art?.turning ? art.turning : art?.reading;
  const book = seatCheck?.bookPosition(visitor) || lapBookDefaults[visitor.id];
  const defaultBook = lapBookDefaults[visitor.id];
  paintFrame(seatedFrame, seatedSprite, sitting, sitScale, geometry.hip, readingPose, art?.fit?.reading);
  const offset = readingPose ? {
    x: (book.x - defaultBook.x) * sitScale * activeSeat.facing,
    y: (book.y - defaultBook.y) * sitScale,
  } : { x: 0, y: 0 };
  seatedFrame.style.transformOrigin = (geometry.hip.x * sitScale) + 'px ' + (geometry.hip.y * sitScale) + 'px';
  seatedFrame.style.setProperty('--breath-unit', .62 / Math.max(1, geometry.hip.y * sitScale));
  positionPose(poseBox, hip, direction, 1 - blend, lean);
  positionPose(seatedPose, { x: hip.x + offset.x, y: hip.y + offset.y }, activeSeat.facing, blend, lean * .4);
  const point = {
    x: (position.x / 100 + hip.x / (roomWidth || 1)) * roomArtSize.width,
    y: (position.y / 100 + hip.y / (roomHeight || 1)) * roomArtSize.height,
  };
  const bookPoint = mode === 'seated' && readingPose && roomWidth && roomHeight ? {
    x: point.x + (offset.x + (defaultBook.x - geometry.hip.x) * sitScale * activeSeat.facing) / roomWidth * roomArtSize.width,
    y: point.y + (offset.y + (defaultBook.y - geometry.hip.y) * sitScale) / roomHeight * roomArtSize.height,
  } : null;
  const seatedFeet = {
    x: target.x + offset.x + (sitting.width * .62 - geometry.hip.x) * sitScale * activeSeat.facing,
    y: target.y + offset.y + (sitting.height - geometry.hip.y) * sitScale,
  };
  return { point, bookPoint, feet: interpolate({ x: 0, y: 0 }, seatedFeet, blend) };
}

function draw() {
  listenerPosition = position;
  avatar.style.left = position.x + '%';
  avatar.style.top = position.y + '%';
  const chairAction = Boolean(activeSeat);
  let feet = { x: 0, y: 0 };
  room.classList.toggle('is-seating', chairAction);
  room.dataset.seat = activeSeat?.id || '';
  room.classList.toggle('is-resting', mode === 'seated');
  avatar.classList.toggle('is-idle', mode === 'idle');
  avatar.classList.toggle('is-bowing', mode === 'bowing');
  if (visitor) {
    const standingHeight = standHeight(position);
    const persimmon = persimmonStage ? persimmonArt.get(visitor.id) : null;
    const activityArt = persimmon ? {
      carry: snackPath(persimmon[persimmonStage]),
      fit: { carry: persimmon.fit },
      ...(persimmonStage === 'carry' ? {
        walkCycle: persimmon.walkCycle?.map(snackPath),
        stride: snackPath(persimmon.stride),
        passing: snackPath(persimmon.passing),
        walkFrame: persimmon.walkFrame,
      } : {}),
    } : null;
    const art = activityArt || (bookshelf?.hasBook() ? readingArt.get(visitor.id) : null);
    const greetingArt = bowArt[visitor.id];
    bowSprite.hidden = mode !== 'bowing' || !avatar.classList.contains('is-greeting') || !greetingArt || !bowSprite.naturalWidth;
    if (!bowSprite.hidden) {
      const scale = standingHeight * .94 / greetingArt.height;
      bowSprite.style.width = 1024 * scale + 'px';
      bowSprite.style.left = -greetingArt.x * scale + 'px';
      bowSprite.style.top = -greetingArt.y * scale + 'px';
    }
    spriteFrame.hidden = !bowSprite.hidden;
    avatar.style.setProperty('--breath-unit', .62 / Math.max(1, standingHeight));
    const geometry = seatGeometry(activeSeat || lastSeat);
    let seated = null;
    if (chairAction) {
      seated = drawChairPose(standingHeight, geometry, art);
      feet = seated.feet;
      listenerPosition = interpolate(position, {
        x: geometry.contact.x / roomArtSize.width * 100,
        y: geometry.contact.y / roomArtSize.height * 100,
      }, smooth(seatProgress));
    } else {
      const walkArt = art?.carry && mode === 'walking'
        ? (art.walkCycle?.[walkCycleFrame] ?? (frameNumber === 1 ? art.stride : frameNumber === 2 ? art.passing : null))
        : null;
      const frame = walkArt ? art.walkFrame : visitor.frames[art?.carry ? 0 : frameNumber];
      const baseline = frame.baseline ?? frame.height;
      paintFrame(spriteFrame, sprite, frame, standingHeight / baseline,
        { x: frame.width / 2, y: baseline }, walkArt || art?.carry, walkArt ? undefined : art?.fit?.carry);
      const sway = art?.carry && !walkArt && mode === 'walking' ? walkSway : 0;
      const facing = mode === 'walking' && !art?.walkCycle ? walkFacing : direction;
      positionPose(poseBox, { x: 0, y: -walkBob * roomWidth / roomArtSize.width },
        facing, 1, sway * 1.2, 1 - Math.abs(sway) * .007);
    }
    avatar.style.setProperty('--shadow-width', standingHeight * .43 + 'px');
    avatar.style.setProperty('--shadow-height', standingHeight * .08 + 'px');
    bookshelf?.renderBook(mode === 'seated', art);
    seatCheck?.render(geometry.contact, seated?.point, seated?.bookPoint);
  }
  const footY = position.y + feet.y / (roomHeight || 1) * 100;
  const depth = Math.round(footY * 10) + 1;
  avatar.style.zIndex = String(depth);
  avatar.style.setProperty('--shadow-x', feet.x + 'px');
  avatar.style.setProperty('--shadow-y', feet.y + 'px');
  navigation.drawDebug(position, (visitor?.walking.footRadiusPx ?? 0) / roomArtSize.width * 100, walkingPath, footY);
  audio.update(listenerPosition);
  if (avatarWarmth) {
    const hearth = Math.max(0, 1 - distance(listenerPosition, { x: 12, y: 65 }) / 27);
    const windowLight = Math.max(0, 1 - distance(listenerPosition, { x: 40, y: 63 }) / 29);
    avatar.style.setProperty('--avatar-brightness', 1 + avatarWarmth * (.018 + .061 * hearth + .05 * windowLight));
    avatar.style.setProperty('--avatar-sepia', avatarWarmth * (.035 + .115 * hearth + .06 * windowLight));
    avatar.style.setProperty('--avatar-saturation', 1 + avatarWarmth * (.025 + .08 * hearth));
  }
  bookshelf?.draw(position, mode, canReadBooks());
  window.roomFamily.draw(position, Boolean(visitor) && mode === 'idle');
}
function setQuiet(value) {
  quiet = value;
  experience.classList.toggle('is-quiet', value);
  controls.inert = value || !engaged;
}

function timeToRest() {
  clearTimeout(quietTimer);
  // 책을 들고 앉았을 때는 '동화 펼치기'가 숨지 않게 조용한 쉬기를 하지 않아요(Claude 추가).
  if (mode === 'seated' && !bookshelf?.hasBook()) {
    quietTimer = setTimeout(() => {
      if (controls.contains(document.activeElement)) document.activeElement.blur();
      setQuiet(true);
    }, 3000);
  }
}

function interact() {
  if (!engaged) {
    engaged = true;
    clearTimeout(cueTimer);
    clearTimeout(warmTimer);
    room.classList.remove('is-cueing');
    experience.classList.add('is-engaged');
  }
  setQuiet(false);
  timeToRest();
}

function showState() {
  const sitting = mode === 'seated';
  windowBird.update(sitting);
  stand.hidden = !sitting;
  element('home-story-open').hidden = !sitting || !bookshelf?.hasBook();
  // 12-16: 걷거나 앉아 있을 때도 단추줄은 그 자리에 두고, 흐리게 해서 눌리지 않게만 해요(줄이 들썩이지 않게).
  const resting = mode !== 'idle';
  visitors.hidden = false;
  visitors.inert = resting;
  visitors.classList.toggle('is-resting', resting);
  for (const seat of Object.values(seats)) {
    const button = element(seat.button);
    const selected = sitting && activeSeat === seat;
    button.setAttribute('aria-pressed', String(selected));
    // 12-13: 영어 문장 안에서는 'floor cushion'처럼 소문자로 읽혀요.
    const label = roomText(seat.label);
    const name = document.documentElement.lang === 'ko' ? label : label.charAt(0).toLowerCase() + label.slice(1);
    button.setAttribute('aria-label', roomText(selected ? '앉아 있는 {name}' : '{name}에 앉기', { name }));
  }
  // 책을 들고 있으면 방석에 앉아 펼치라고 알려 줘요(Claude 추가, 뮤즈 리뷰 2번).
  const holding = Boolean(bookshelf?.hasBook());
  hint.textContent = roomText(sitting
    ? (holding ? '동화 펼치기를 누르면 이야기가 열려요.' : '원하는 만큼 쉬어 가세요.')
    : (holding ? '책을 들었어요. 바닥 방석에 앉아 펼쳐 보세요.' : '바닥을 누르면 걸어요. 바닥 방석에 앉아 보세요.'));
}
document.addEventListener('roomlanguagechange', showState);

function finishWalking(destination, seat, keyboard, onArrival) {
  position = destination;
  lastStanding = position;
  mode = 'idle';
  frameNumber = 0;
  walkBob = walkSway = 0;
  walkingPath = [];
  draw();
  saveVisit();
  if (seat) changeSeat(seat, true, keyboard);
  else {
    showState();
    onArrival?.();
  }
}

function walkingProfile(length, speed, acceleration) {
  const peak = Math.min(speed, Math.sqrt(length * acceleration));
  const ramp = peak / acceleration;
  const cruise = Math.max(0, (length - peak * ramp) / peak);
  const duration = ramp * 2 + cruise;
  return {
    duration,
    travelled(time) {
      if (time < ramp) return acceleration * time ** 2 / 2;
      if (time >= ramp + cruise) return length - acceleration * (duration - time) ** 2 / 2;
      return peak * (time - ramp / 2);
    },
  };
}

function walkTo(destination, seat = null, keyboard = false, onArrival = null) {
  if (!visitor || (mode !== 'idle' && mode !== 'walking') || familyApproach) return false;
  const { footRadiusPx, walkSpeedPxPerSec, accelPxPerSec2, maxTurnDegPerSec, gaitCycleSec } = visitor.walking;
  const footRadius = footRadiusPx / roomArtSize.width * 100;
  const shapes = navigation.blockers(footRadius);
  const origin = navigation.nearest(position, shapes);
  const target = seat ? destination : navigation.nearest(destination, shapes);
  if (!origin || !target || !navigation.valid(target, shapes)) return false;
  const path = navigation.route(origin, target, shapes, footRadius);
  if (!path) return false;

  cancelAnimationFrame(animationId);
  const revision = ++walkRevision;
  position = origin;
  const lengths = path.slice(1).map((point, i) => distance(path[i], point) * roomArtSize.width / 100);
  const length = lengths.reduce((sum, value) => sum + value, 0);
  if (stillMotion() || length < 3) {
    const delta = target.x - position.x;
    if (Math.abs(delta) > .05) direction = Math.sign(delta);
    finishWalking(target, seat, keyboard, onArrival);
    return true;
  }

  if (mode !== 'walking') {
    walkHeading = direction === 1 ? 0 : Math.PI;
    walkFacing = direction;
  }
  mode = 'walking';
  walkingPath = path.slice(1);
  showState();
  const profile = walkingProfile(length, walkSpeedPxPerSec, accelPxPerSec2);
  const start = performance.now();
  const stride = walkSpeedPxPerSec * gaitCycleSec / 2;
  let lastTime = start;
  let stepNumber = 0;
  let segment = 0;
  let covered = 0;

  function walk(now) {
    if (revision !== walkRevision) return;
    const time = (now - start) / 1000;
    if (time >= profile.duration || stillMotion()) {
      finishWalking(target, seat, keyboard, onArrival);
      return;
    }

    const travelled = profile.travelled(time);
    while (segment < lengths.length - 1 && travelled >= covered + lengths[segment]) {
      covered += lengths[segment++];
    }
    const from = path[segment];
    const to = path[segment + 1];
    position = interpolate(from, to, lengths[segment] ? clamp((travelled - covered) / lengths[segment], 0, 1) : 0);
    lastStanding = position;
    walkingPath = path.slice(segment + 1);

    const heading = Math.atan2((to.y - from.y) * roomArtSize.height / roomArtSize.width, to.x - from.x);
    const turn = Math.atan2(Math.sin(heading - walkHeading), Math.cos(heading - walkHeading));
    const dt = Math.min((now - lastTime) / 1000, .05);
    const maxTurn = maxTurnDegPerSec * Math.PI / 180 * dt;
    walkHeading += clamp(turn, -maxTurn, maxTurn);
    const desiredFacing = Math.abs(Math.cos(heading)) < .19 ? direction : Math.sign(Math.cos(walkHeading));
    walkFacing += clamp(desiredFacing - walkFacing, -dt * 10, dt * 10);
    const walkingWithCycleArt = (bookshelf?.hasBook() && readingArt.get(visitor.id)?.walkCycle) ||
      (persimmonStage === 'carry' && persimmonArt.get(visitor.id)?.walkCycle);
    if (walkingWithCycleArt) {
      if (Math.abs(Math.cos(heading)) >= .19) direction = Math.sign(to.x - from.x);
    } else if (Math.abs(walkFacing) >= .15) direction = Math.sign(walkFacing);
    const phase = travelled / stride;
    walkCycleFrame = Math.floor(phase * 2) % 4;
    const nextStep = Math.floor(phase + .15);
    if (nextStep !== stepNumber) {
      stepNumber = nextStep;
      audio.step();
    }
    frameNumber = phase > .1 ? 1 + nextStep % 2 : 0;
    const ease = Math.min(1, time * 6, (profile.duration - time) * 6);
    walkSway = Math.sin(phase * Math.PI) * ease;
    walkBob = (visitor.height < .4 ? 3 : 2) * Math.abs(Math.sin(phase * Math.PI)) * ease;
    lastTime = now;
    draw();
    animationId = requestAnimationFrame(walk);
  }
  animationId = requestAnimationFrame(walk);
  return true;
}

function bow(facing, after, duration = 950) {
  mode = 'bowing';
  direction = facing;
  draw();
  showState();

  const finish = () => {
    mode = 'idle';
    draw();
    showState();
    after?.();
  };
  if (stillMotion() && !avatar.classList.contains('is-greeting')) finish();
  else setTimeout(finish, duration);
}

function changeSeat(seat, sit, keyboard = false, after = null) {
  if (sit ? mode !== 'idle' : mode !== 'seated') return;
  clearTimeout(quietTimer);
  setQuiet(false);
  activeSeat = seat;
  mode = sit ? 'sitting' : 'rising';
  showState();
  seatApproachFacing = direction;
  const start = performance.now();
  let creaked = false;

  function settle(time) {
    const timePart = stillMotion() ? 1 : clamp((time - start) / 780, 0, 1);
    seatProgress = sit ? timePart : 1 - timePart;
    direction = sit && seatProgress < .14 ? seatApproachFacing : seat.facing;
    draw();
    if (!creaked && timePart >= (sit ? .73 : .23)) {
      audio.chair();
      creaked = true;
    }
    if (timePart < 1) {
      animationId = requestAnimationFrame(settle);
      return;
    }
    mode = sit ? 'seated' : 'idle';
    if (!sit) activeSeat = null;
    lastStanding = seat.approach;
    draw();
    saveVisit();
    showState();
    const seatName = roomText(seat.label);
    status.textContent = roomText(sit ? '{name}에 앉았어요.' : '{name}에서 일어났어요.', { name: document.documentElement.lang === 'ko' ? seatName : seatName.charAt(0).toLowerCase() + seatName.slice(1) });
    if (keyboard) (sit ? stand : element(seat.button)).focus({ preventScroll: true });
    timeToRest();
    after?.();
  }
  if (stillMotion()) settle(start);
  else animationId = requestAnimationFrame(settle);
}
function playCue() {
  if (engaged) return;
  room.classList.add('is-cueing');
  warmTimer = setTimeout(() => room.classList.remove('is-cueing'), 2000);
}

experience.addEventListener('pointerdown', interact);
window.addEventListener('keydown', event => {
  if (event.code === 'KeyD' && !event.repeat && !event.ctrlKey && !event.metaKey &&
      !event.target.closest?.('input, textarea, select, [contenteditable], dialog') &&
      roomSettings.testing) {
    navigation.toggleDebug();
    draw();
  }
  if (experience.hidden || element('home-story').open || event.defaultPrevented || shelfDialog?.open || event.target.closest?.('#weather-dialog, .room-header-actions')) return;
  const wasQuiet = quiet;
  interact();
  if (wasQuiet && (event.key === 'Tab' || event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    stand.focus({ preventScroll: true });
  }
});
function chooseSeat(event, seat) {
  if (swallowClick) return;
  if (mode !== 'idle' && mode !== 'walking') return;
  interact();
  lastSeat = seat;
  walkTo(seat.approach, seat, event.detail === 0);
}

const kitchenEntry = element('kitchen-entry');
const kitchenDoorway = { x: 4, y: 90 };
kitchenEntry.addEventListener('click', () => {
  if (!visitor || familyApproach || window.roomKitchen.active() || element('weather-dialog').open || shelfDialog?.open) return;
  const go = () => walkTo(kitchenDoorway, null, false, () => window.roomKitchen.enter(visitor, kitchenEntry, stillMotion));
  if (mode === 'seated') changeSeat(activeSeat, false, false, go);
  else go();
});
const gardenEntry = element('garden-entry');
const gardenDoorway = { x: 93, y: 80 };
gardenEntry?.addEventListener('click', () => {
  if (!visitor || familyApproach || !window.roomGarden || window.roomGarden.active() || window.roomKitchen?.active() || element('weather-dialog').open || shelfDialog?.open) return;
  const go = () => walkTo(gardenDoorway, null, false, () => window.roomGarden.enter(visitor, gardenEntry, stillMotion));
  if (mode === 'seated') changeSeat(activeSeat, false, false, go);
  else go();
});
element('home-story-open').addEventListener('click', () => {
  if (mode === 'seated') window.roomKitchen.read(bookshelf?.currentBook());
});

chair.addEventListener('click', event => chooseSeat(event, seats.window));
stand.addEventListener('click', event => changeSeat(activeSeat, false, event.detail === 0));
element('fruit-tray')?.addEventListener('click', () => {
  if (swallowClick) return;
  interact();
  window.roomFamily.givePersimmon?.();
});

room.addEventListener('click', event => {
  if (event.target.closest('button, .fam-bubble')) return;
  if (mode === 'seated') return;
  interact();
  const bounds = room.getBoundingClientRect();
  const point = {
    x: (event.clientX - bounds.left) / bounds.width * 100,
    y: (event.clientY - bounds.top) / bounds.height * 100,
  };
  if (!canReadBooks() && point.x >= 78.5 && point.x <= 91.5 && point.y >= 10 && point.y <= 53) return;
  if (point.x <= hearth.right && point.y >= hearth.top && point.y <= hearth.bottom) {
    walkTo(hearth.approach, null, false, () => {
      direction = hearth.centerX < position.x ? -1 : 1;
      draw();
      saveVisit();
    });
    return;
  }
  if (navigation.onFloor(point)) walkTo(point);
});

for (const target of room.querySelectorAll('.furniture-target')) {
  target.addEventListener('pointerdown', event => {
    swallowClick = false;
    if (event.pointerType === 'mouse' || mode === 'seated') return;
    pressedAt = { x: event.clientX, y: event.clientY };
    clearTimeout(longPress);
    heldTarget?.classList.remove('is-held');
    longPress = setTimeout(() => {
      heldTarget = target;
      target.classList.add('is-held');
      swallowClick = true;
    }, 500);
  });
  target.addEventListener('pointermove', event => {
    if (pressedAt && Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y) > 10) clearTimeout(longPress);
  });
  const endHold = () => {
    clearTimeout(longPress);
    pressedAt = null;
    const held = heldTarget;
    setTimeout(() => {
      held?.classList.remove('is-held');
      if (heldTarget === held) heldTarget = null;
      swallowClick = false;
    }, 650);
  };
  target.addEventListener('pointerup', endHold);
  target.addEventListener('pointercancel', endHold);
  target.addEventListener('contextmenu', event => event.preventDefault());
}

async function loadVisitors() {
  const response = await fetch('images/avatar-frames.json?v=walk-1');
  if (!response.ok) throw new Error('아바타 그림 정보를 열 수 없어요.');
  const { visitors: choices } = await response.json();
  // 내 컴퓨터에서만: 비공개 폴더의 영지님 아바타를 더해요(jjimjilbang-private/livingroom-me.js, Claude 11-27).
  addExtraArt(window.roomExtraArt);
  choices.push(...(window.roomExtraVisitors || []));
  visitor = choices.find(choice => choice.id === saved.visitor) || choices[1];
  // 옷 바꾸기(현주언니 평상복·행사복, Claude 11-27): hidden인 아바타는 버튼이 없고, outfit이 있는 아바타를 고르면 '옷 바꾸기' 버튼이 나와요.
  const buttons = new Map();
  const outfitButton = document.createElement('button');
  outfitButton.type = 'button';
  outfitButton.className = 'outfit-toggle';
  const showChoice = () => {
    for (const [id, control] of buttons) control.setAttribute('aria-pressed', String(id === (visitor.outfitOf || visitor.id)));
    const next = visitor.outfit && choices.find(choice => choice.id === visitor.outfit.next);
    outfitButton.hidden = !next;
    if (next) outfitButton.textContent = '👗 ' + visitor.outfit.button;
  };
  const choose = choice => {
    if (mode !== 'idle') return false;
    if (choice !== visitor) bookshelf?.returnBook();
    visitor = choice;
    loadReadingArt(visitor);
    loadPersimmonArt(visitor);
    loadBowArt();
    showChoice();
    draw();
    saveVisit();
    return true;
  };
  const addButton = choice => {
    if (choice.hidden) return;
    const button = document.createElement('button');
    button.type = 'button';
    window.roomLanguage.bind(button, choice.label);
    button.addEventListener('click', () => {
      // 현주언니가 행사복을 입고 있으면 버튼을 다시 눌러도 그 옷 그대로
      if (visitor.outfitOf === choice.id) return;
      choose(choice);
    });
    buttons.set(choice.id, button);
    visitors.insertBefore(button, outfitButton.isConnected ? outfitButton : null);
  };
  for (const choice of choices) addButton(choice);
  outfitButton.addEventListener('click', () => {
    const next = visitor.outfit && choices.find(choice => choice.id === visitor.outfit.next);
    if (next) choose(next);
  });
  visitors.append(outfitButton);
  // 로그인한 두 분만: 나중에 비공개 아바타를 더하는 고리(livingroom-pair.js, Claude 11-27).
  // 그림은 잠긴 데이터베이스에서 받은 data 주소라서 공개 홈페이지에는 그림이 하나도 없어요.
  addVisitorsLater = (list, art, pickId) => {
    addExtraArt(art);
    for (const choice of list || []) {
      if (choices.some(old => old.id === choice.id)) continue;
      choices.push(choice);
      addButton(choice);
    }
    const pick = choices.find(choice => choice.id === pickId);
    if (pick && pick !== visitor) choose(pick);
    else showChoice();
  };
  showChoice();
  loadBowArt();
  loadReadingArt(visitor);
  loadPersimmonArt(visitor);
  draw();
  showState();
}
let addVisitorsLater = null;
function addExtraArt(extraArt = {}) {
  Object.assign(readingSprites, extraArt.reading);
  Object.assign(persimmonSprites, extraArt.persimmon);
  Object.assign(bowArt, extraArt.bow);
  Object.assign(lapBookDefaults, extraArt.lap);
}

function loadBowArt() {
  if (bowArt[visitor.id]) bowSprite.src = bowArt[visitor.id].src || 'images/bow-' + visitor.id + '.webp';
  else bowSprite.removeAttribute('src');
}

bowSprite.addEventListener('load', draw);
bowSprite.addEventListener('error', draw);

const audio = { update() {}, step() {}, chair() {}, pageTurn() {} };
const windowBird = { update() {} };
let approachFailed = null;
window.roomAvatar = {
  stillMotion,
  // 12-11: 방석으로 걸어가는 중에 다른 방석을 누르면, 하던 걸음을 멈추고 바로 새 방석으로 가요(두 번 누르지 않아도 돼요).
  cancelApproach() {
    if (!familyApproach) return;
    const failed = approachFailed;
    familyApproach = false;
    approachFailed = null;
    ++walkRevision;
    cancelAnimationFrame(animationId);
    if (mode === 'walking') { mode = 'idle'; walkingPath = []; showState(); }
    failed?.();
  },
  approach(target, after, failed) {
    if (!visitor || familyApproach || !['idle', 'walking', 'seated'].includes(mode)) return false;
    const destination = {
      x: clamp(target.x + (target.offsetX ?? 7.8), floor.left, floor.right),
      y: clamp(target.y + (target.offsetY ?? 6), floor.back, floor.front),
    };
    const start = () => {
      let arrived = false;
      const started = walkTo(destination, null, false, () => {
        arrived = true;
        familyApproach = false;
        approachFailed = null;
        after();
      });
      if (!arrived) { familyApproach = started; approachFailed = started ? failed : null; }
      if (!started) failed();
      return started;
    };
    if (mode !== 'seated') return start();
    changeSeat(activeSeat, false, false, start);
    return true;
  },
  bowToward(x, after) {
    if (!visitor || mode !== 'idle') return;
    const facing = x < position.x ? -1 : 1;
    bow(facing, after, stillMotion() ? 300 : 900);
  },
  hasPersimmonArt() {
    return persimmonArt.has(visitor?.id);
  },
  // 지금 아바타 종류(woman, man, boy, girl). 불멍 그림 고를 때 씀(Claude 추가, 11-21).
  visitorId() {
    return visitor?.id;
  },
  faceToward(x) {
    if (!visitor || mode !== 'idle') return;
    direction = x < position.x ? -1 : 1;
    draw();
  },
  setCarrying(stage, kind = 'persimmon') {
    persimmonStage = stage;
    snackKind = stage ? kind : 'persimmon';
    if (stage) preloadSnack(persimmonArt.get(visitor?.id));
    draw();
  },
  eatPersimmon(after, kind = 'persimmon', ms = 1300) {
    persimmonStage = 'eating';
    snackKind = kind;
    draw();
    setTimeout(() => {
      persimmonStage = null;
      snackKind = 'persimmon';
      draw();
      after?.();
    }, stillMotion() ? 200 : ms);
  },
  // 먹는 그림의 입 쪽 위치(아바타 그림 상자 기준 0~1). 호호 입김 놓을 때 씀.
  facing() { return direction; },
  // 같이 놀기(multiplayer.js)가 내 아바타 자리·종류를 읽기만 하는 함수예요(Claude 추가, 11-24).
  snapshot() {
    if (!visitor) return null;
    // seat: 방석에 앉아 있을 때만. 앉은 자리(%)·방석 앞 서는 자리 높이(%)·보는 쪽(Claude 11-27, 두 분 함께 있기용).
    const seat = mode === 'seated' && activeSeat ? {
      x: activeSeat.contact.x / roomArtSize.width * 100, y: activeSeat.contact.y / roomArtSize.height * 100,
      ay: activeSeat.approach.y, facing: activeSeat.facing,
    } : null;
    return { x: position.x, y: position.y, avatar: visitor.id, facing: direction, walking: mode === 'walking', path: mode === 'walking' ? walkingPath : null, floor: { back: floor.back, front: floor.front }, seat };
  },
  // 로그인한 두 분만 쓰는 고리(livingroom-pair.js): 비공개 아바타 더하기, 지금 할 수 있는지 알기.
  addVisitors(list, art, pickId) { if (addVisitorsLater) addVisitorsLater(list, art, pickId); return Boolean(addVisitorsLater); },
  roomHeight() { return roomHeight; },
};

const weatherKey = 'maeum_weather_v1';
const weatherWindow = element('weather-window');
const weatherRadio = element('weather-radio');
const weatherDialog = element('weather-dialog');
const weatherOptions = [...weatherDialog.querySelectorAll('[data-weather]')];
const weatherNames = new Set(weatherOptions.map(option => option.dataset.weather));
let selectedWeather;

function showWeather(weather) {
  selectedWeather = weather;
  weatherWindow.dataset.weather = weather;
  for (const option of weatherOptions) {
    option.setAttribute('aria-pressed', String(option.dataset.weather === weather));
  }

}

try { selectedWeather = localStorage.getItem(weatherKey); } catch {}
if (weatherNames.has(selectedWeather)) showWeather(selectedWeather);
else showWeather('sunny');
weatherRadio.addEventListener('click', () => {
  if (!weatherDialog.open) weatherDialog.showModal();
});
for (const option of weatherOptions) {
  option.addEventListener('click', () => {
    showWeather(option.dataset.weather);
    window.roomFamily.playWeather(selectedWeather);
    try { localStorage.setItem(weatherKey, selectedWeather); } catch {}
    weatherDialog.close();
  });
}
weatherDialog.addEventListener('close', () => weatherRadio.focus({ preventScroll: true }));
window.addEventListener('pagehide', saveVisit);
new ResizeObserver(([entry]) => {
  roomWidth = entry.contentRect.width;
  roomHeight = entry.contentRect.height;
  draw();
}).observe(room);
cueTimer = setTimeout(playCue, 6000);
loadVisitors().catch(() => {
  hint.textContent = roomText('아바타 그림을 불러오지 못했어요. 페이지를 새로고침해 보세요.');
  status.textContent = hint.textContent;
});
// 12-14: 물건을 누르면 그 이름표는 마우스가 떠나거나 초점이 옮겨질 때까지 숨겨요.
room.addEventListener('click', event => {
  const target = event.target.closest?.('.furniture-target');
  if (!target) return;
  target.classList.add('is-label-quiet');
  const clear = () => target.classList.remove('is-label-quiet');
  target.addEventListener('pointerleave', clear, { once: true });
  target.addEventListener('blur', clear, { once: true });
}, true);
