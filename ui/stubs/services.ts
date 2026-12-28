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
