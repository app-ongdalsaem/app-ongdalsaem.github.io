import { month, questions } from '../samples';
import { localDay as day } from 'app/src/lib/time';
/** Nothing here talks to a server: the page shows samples. */
const none = async () => undefined, empty = async () => [];
export const localDay = day, MAX_ATE_NOTE = 200;
export const fetchDiaryMonth = async (y: number, m: number) => month(y, m);
export const fetchKitchenTotals = async () => ({ meals: 52, dishes: 31 });
export const QUESTION_CATEGORIES = ['whatToEat', 'recipe', 'restaurant', 'groceries', 'tools', 'other'];
export const fetchQuestionsPage = async (_: any, f: any) => ({ items: questions().filter((q) => (!f.category || q.category === f.category) && (!f.query || q.body.includes(f.query))), next: null });
export const deleteEatenLog = none, updateEatenNote = none, deleteQuestion = none, reportQuestion = none, blockUser = none, fetchMyMarks = empty, setAcorn = none, setSaved = none, hasUnread = async () => true;
export const useDailyForecast = () => [], DayPlanSheet = () => null, myUserId = async () => null, supabase = {};
export const profileChanged = none, sameGroup = () => false;
/** The app's rule (services/weather): the forecast nearest to a time. */
export const tempAt = (f: any, at: Date) => (f.points.length ? f.points.reduce((b: any, p: any) => (Math.abs(+p.at - +at) < Math.abs(+b.at - +at) ? p : b)).tempC : f.tempC);
export const countOf = () => 0, readWithMethods = none, toPerson = (p: any) => p;
