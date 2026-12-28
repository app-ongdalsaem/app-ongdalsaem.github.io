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
/** This month's sample diary, up to today. */
export function month(y: number, m: number) {
  const out = [], end = new Date(); let i = 0;
  for (let d = 1; d <= 31; d++) { const at = new Date(y, m, d); if (at.getMonth() !== m || at > end) break; const date = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (REST.has(d) && date !== today) continue; const k = date === today ? 'jjigae' : ORDER[(i++ + m) % ORDER.length]; out.push({ date, mood: null, cooked: [], eaten: [{ id: date, foodId: k, name: NAME[k], photo: PHOTO[k], note: null, date }] }); }
  return out;
}
const ago = (min: number) => new Date(Date.now() - min * 60_000);
const q = (id: string, body: string, category: string, name: string, answers: number, min: number, mood: string, tempC: number, photo?: string) => ({ id, body, category, imageUrl: photo ? PHOTO[photo] : null, place: say('Mapo', '마포구'), author: { id, name, handle: name, avatarUrl: null }, answers, mine: false, createdAt: ago(min), savedByMe: false, mood, tempC });
export const questions = () => say([
  q('1', 'A warm noodle place near the market?\nSomewhere good to eat alone on a rainy day.', 'restaurant', 'minji', 6, 12, 'rain', 14, 'soba'),
  q('2', 'How do you keep kimchi stew from getting too salty?', 'recipe', 'daniel', 4, 58, 'rain', 14, 'jjigae'),
  q('3', 'Where do you buy good tofu around here?\nThe kind made the same morning.', 'groceries', 'sora', 3, 190, 'clear', 19),
], [
  q('1', '시장 근처 따뜻한 국수집 추천\n비 오는 날 혼자 먹기 좋은 곳', 'restaurant', '민지', 6, 12, 'rain', 14, 'soba'),
  q('2', '김치찌개가 짤 때 간 맞추는 방법', 'recipe', '도윤', 4, 58, 'rain', 14, 'jjigae'),
  q('3', '동네 손두부 파는 곳\n아침에 만든 두부 찾는 중', 'groceries', '소라', 3, 190, 'clear', 19),
]);
