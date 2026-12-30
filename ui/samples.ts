import pasta from 'app/assets/holidays/food/pasta_day.jpg';
import soba from 'app/assets/holidays/food/omisoka.jpg';
import tteokguk from 'app/assets/holidays/food/seollal.jpg';
import samgye from 'app/assets/holidays/food/chobok.jpg';
import jjajang from 'app/assets/holidays/food/black_day.jpg';
import pancakes from 'app/assets/holidays/food/new_year.jpg';
import patjuk from 'app/assets/holidays/food/dongji.jpg';
import grill from 'app/assets/holidays/food/samgyeopsal.jpg';
import somen from 'app/assets/holidays/food/obon.jpg';
import cookies from 'app/assets/holidays/food/anzac.jpg';
import pie from 'app/assets/holidays/food/pi_day.jpg';
import jjigae from 'app/assets/mock/kimchi1.png';
/** The app's own dish pictures. */
export const PHOTO = Object.fromEntries(Object.entries({ pasta, soba, tteokguk, samgye, jjajang, pancakes, patjuk, grill, somen, cookies, pie, jjigae }).map(([k, v]) => [k, new URL(v as string, import.meta.url).href]));
export const ko = document.documentElement.lang === 'ko';
export const say = <T,>(en: T, k: T) => (ko ? k : en);
const day = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const today = day(0);
export const NAME: Record<string, string> = say(
  { pasta: 'Tomato spaghetti', soba: 'Shrimp tempura soba', tteokguk: 'Rice cake soup', samgye: 'Ginseng chicken soup', jjajang: 'Black bean noodles', pancakes: 'Berry pancakes', patjuk: 'Red bean porridge', grill: 'Grilled pork belly', somen: 'Cold somen', cookies: 'Oat cookies', pie: 'Cherry pie', jjigae: 'Kimchi stew' },
  { pasta: '토마토 스파게티', soba: '새우튀김 소바', tteokguk: '떡국', samgye: '삼계탕', jjajang: '짜장면', pancakes: '베리 팬케이크', patjuk: '팥죽', grill: '삼겹살 구이', somen: '냉소면', cookies: '오트밀 쿠키', pie: '체리 파이', jjigae: '김치찌개' });
const ORDER = ['jjigae', 'pasta', 'tteokguk', 'pancakes', 'grill', 'soba', 'cookies', 'samgye', 'jjajang', 'somen', 'patjuk', 'pie'];
const REST = new Set([2, 5, 9, 12, 13, 18, 22]);
const MEAL: Record<string, string> = { pancakes: 'breakfast', patjuk: 'breakfast', cookies: 'snack', pie: 'snack', jjigae: 'lunch', soba: 'lunch', jjajang: 'lunch', somen: 'lunch' };
const gone = new Set<string>(), notes = new Map<string, string>();
/** "…" in the diary: this visit only. */
export const dropLog = async (id: string) => { gone.add(id); }, noteLog = async (id: string, note: string) => { notes.set(id, note); };
/** This month's sample diary, up to today, in the shape of services/foods DiaryDay. Today: breakfast logged, lunch shared (dinner is planned, below). */
export function month(y: number, m: number) {
  const out: any[] = [], end = new Date(); let i = 0;
  const log = (k: string, date: string, n = '') => ({ id: date + n, foodId: k, name: NAME[k], photo: PHOTO[k], note: notes.get(date + n) || null, date, at: null, meals: [MEAL[k] ?? 'dinner'] });
  for (let d = 1; d <= 31; d++) { const at = new Date(y, m, d); if (at.getMonth() !== m || at > end) break; const date = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (date === today) { out.push({ date, mood: null, cooked: [{ id: 'jjigae', name: NAME.jjigae, photo: PHOTO.jjigae, mood: 'rain', tempC: 14, acorns: 12, meals: ['lunch'] }], eaten: [log('pancakes', date)].filter((e) => !gone.has(e.id)) }); continue; }
    if (REST.has(d)) continue; const n = i++ + m, k = ORDER[n % ORDER.length], k2 = ORDER[(n + 5) % ORDER.length];
    out.push({ date, mood: null, cooked: [], eaten: [log(k, date), ...(n % 3 === 0 ? [log(k2, date, 'b')] : [])].filter((e) => !gone.has(e.id)) }); }
  return out;
}
/** Dinner today and lunch tomorrow, already planned. */
export const plans = [{ id: 'p0', date: today, meal: 'dinner', foodId: 'pasta', name: NAME.pasta, photo: PHOTO.pasta }, { id: 'p1', date: day(1), meal: 'lunch', foodId: 'soba', name: NAME.soba, photo: PHOTO.soba }];
const ago = (min: number) => new Date(Date.now() - min * 60_000);
const q = (id: string, body: string, category: string, name: string, answers: number, min: number, mood: string, tempC: number, photo?: string) => ({ id, body, category, imageUrl: photo ? PHOTO[photo] : null, place: say('Mapo', '마포구'), author: { id, name, handle: name, avatarUrl: null }, answers, mine: false, createdAt: ago(min), savedByMe: false, mood, tempC });
export const questions = () => say([
  q('1', 'Noodles near the market?\nSomewhere good to eat alone on a rainy day.', 'restaurant', 'minji', 6, 12, 'rain', 14, 'soba'),
  q('2', 'Kimchi stew too salty?', 'recipe', 'daniel', 4, 58, 'rain', 14, 'jjigae'),
  q('3', 'Where to buy good tofu?\nThe kind made the same morning.', 'groceries', 'sora', 3, 190, 'clear', 19),
], [
  q('1', '시장 근처 따뜻한 국수집 추천\n비 오는 날 혼자 먹기 좋은 곳', 'restaurant', '민지', 6, 12, 'rain', 14, 'soba'),
  q('2', '김치찌개가 짤 때 간 맞추는 방법', 'recipe', '도윤', 4, 58, 'rain', 14, 'jjigae'),
  q('3', '동네 손두부 파는 곳\n아침에 만든 두부 찾는 중', 'groceries', '소라', 3, 190, 'clear', 19),
]);
