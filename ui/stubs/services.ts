import { dropLog, month, noteLog, questions } from '../samples';
import { pool } from '../pool';
import { bumpDiary } from 'app/src/lib/diaryRev';
import { localDay as day } from 'app/src/lib/time';
/** Nothing here talks to a server: the page shows samples. */
const none = async () => undefined, empty = async () => [];
export const localDay = day, MAX_ATE_NOTE = 200;
export const fetchDiaryMonth = async (y: number, m: number) => month(y, m);
export const fetchKitchenTotals = async () => ({ meals: 52, dishes: 31 });
export const QUESTION_CATEGORIES = ['whatToEat', 'recipe', 'restaurant', 'groceries', 'tools', 'other'];
export const fetchQuestionsPage = async (_: any, f: any) => ({ items: questions().filter((q) => (!f.category || q.category === f.category) && (!f.query || q.body.includes(f.query))), next: null });
export const deleteQuestion = none, reportQuestion = none, blockUser = none, fetchMyMarks = async () => Object.assign([], { given: [], saved: [] }), setAcorn = none, setSaved = none, setQuestionSaved = none, hasUnread = async () => true;
export const myUserId = async () => null, supabase = {};
export const profileChanged = none, sameGroup = () => false;
/** The app's rule (services/weather): the forecast nearest to a time. */
export const tempAt = (f: any, at: Date) => (f.points.length ? f.points.reduce((b: any, p: any) => (Math.abs(+p.at - +at) < Math.abs(+b.at - +at) ? p : b)).tempC : f.tempC);
export const countOf = () => 0, readWithMethods = none, toPerson = (p: any) => p;
// The question rows' screen (community/Nearby) also reads these; the page shows its own samples instead.
export const postPlace = () => ({ city: null }), fetchAreaQuestions = empty, fetchNearbyQuestions = empty, fetchTodayTopDishes = async () => ({ items: [], scope: 'area' }), saveLocationChoice = none;

/** My Diary: the menu's Remove and Edit note, this week's count (the app's rule, services/foods fetchWeekMeals) and the plan sheet. */
export const deleteEatenLog = async (id: string) => { await dropLog(id); bumpDiary(); }, updateEatenNote = async (id: string, note: string) => { await noteLog(id, note.trim()); bumpDiary(); };
export const fetchWeekMeals = async (firstDay: number) => {
  const now = new Date(), start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() - firstDay + 7) % 7));
  const all = (start.getMonth() === now.getMonth() ? [now] : [start, now]).flatMap((d) => month(d.getFullYear(), d.getMonth())).filter((d) => d.date >= day(start) && d.date <= day(now)).flatMap((d) => [...d.eaten.map((e: any) => e.foodId), ...d.cooked.map((c: any) => c.id)]);
  return { meals: all.length, dishes: new Set(all).size };
};
const first = pool.filter((d, i) => pool.findIndex((x) => x.name === d.name) === i);
export const recentPool = async () => pool, fetchSavedDishes = async () => first.filter((_, i) => i % 7 === 2), fetchNearby = async ({ query }: any) => first.filter((d) => d.name.toLowerCase().includes(String(query).toLowerCase()));
export const fetchDailyForecast = async () => [['clear', 21], ['rain', 14], ['clear', 19], ["rain", 13], ['clear', 17]].map(([mood, hi], i) => ({ date: day(new Date(Date.now() + i * 86400_000)), mood, hi, lo: (hi as number) - 7 }));
