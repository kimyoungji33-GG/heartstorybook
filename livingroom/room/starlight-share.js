// 거실 「모두의 별하늘」 (Claude, 2026-12-03)
// - 별빛을 띄우면 '별의 자리(x, y)와 시간'만 모두의 하늘에 올라가요. 글은 절대 보내지 않아요(글은 이 컴퓨터에만).
// - 다른 사람 별은 작은 흰 별로, 내 별은 금빛 별로 보여요. 내 별만 눌러서 글을 다시 읽을 수 있어요.
// - 손님(익명) 로그인은 별하늘을 열거나 별빛을 보낼 때만 해요. 이 브라우저에 남아서, 다음에 와도 내 별을 지울 수 있어요.
// - 보호 규칙(together-firebase/database.rules.json): livingroom-stars — 읽기는 로그인한 손님, 쓰기는 자리·시간·uid만, 20초에 한 번.
// - 내 컴퓨터(localhost)에서 시험할 때는 livingroom-stars-test 를 써요.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {
  browserLocalPersistence,
  getAuth,
  setPersistence,
  signInAnonymously,
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {
  getDatabase,
  limitToLast,
  onValue,
  push,
  query,
  ref,
  remove,
  serverTimestamp,
  update,
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js';

const config = window.togetherConfig;
const LOCAL = ['127.0.0.1', 'localhost'].includes(location.hostname);
const PATH = LOCAL ? 'livingroom-stars-test' : 'livingroom-stars';
const LAST = PATH + '-last';
const SHOW = 200; // 하늘에 보여 줄 가장 최근 별 수

if (config?.firebase?.databaseURL) {
  let ready = null;
  let listening = false;
  let stars = [];
  const subscribers = new Set();
  const round = n => Math.round(Math.min(95, Math.max(5, n)) * 100) / 100;

  function connect() {
    if (!ready) {
      ready = (async () => {
        // '같이 놀기'와 따로 쓰는 앱이에요(같이 놀기는 창을 닫으면 끝나는 로그인, 별하늘은 이 브라우저에 남는 로그인).
        const app = initializeApp(config.firebase, 'livingroom-starlight');
        const auth = getAuth(app);
        await setPersistence(auth, browserLocalPersistence).catch(() => {});
        if (auth.authStateReady) await auth.authStateReady();
        if (!auth.currentUser) await signInAnonymously(auth);
        return { auth, db: getDatabase(app) };
      })();
      ready.catch(() => { ready = null; });
    }
    return ready;
  }

  function listen(db) {
    if (listening) return;
    listening = true;
    onValue(query(ref(db, PATH), limitToLast(SHOW)), snap => {
      const next = [];
      snap.forEach(child => {
        const v = child.val() || {};
        next.push({ id: child.key, x: v.x, y: v.y, at: v.at });
      });
      stars = next;
      subscribers.forEach(fn => { try { fn(); } catch (err) { console.warn('starlight share', err); } });
    }, err => { listening = false; console.warn('starlight share', err); });
  }

  const sharedSky = {
    list: () => stars,
    subscribe(fn) { subscribers.add(fn); return () => subscribers.delete(fn); },
    async start() { const { db } = await connect(); listen(db); },
    async add({ x, y }) {
      const { auth, db } = await connect();
      const uid = auth.currentUser.uid;
      const id = push(ref(db, PATH)).key;
      await update(ref(db), {
        [`${PATH}/${id}`]: { x: round(x), y: round(y), at: serverTimestamp(), uid },
        [`${LAST}/${uid}`]: serverTimestamp(),
      });
      listen(db);
      return id;
    },
    async remove(id) {
      const { db } = await connect();
      await remove(ref(db, `${PATH}/${id}`));
    },
  };

  const attach = () => {
    if (!window.roomStarlight?.setSharedSky) return false;
    window.roomStarlight.setSharedSky(sharedSky);
    return true;
  };
  if (!attach()) addEventListener('load', attach, { once: true });
}
