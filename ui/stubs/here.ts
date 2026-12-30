import { createContext, useContext, useSyncExternalStore } from 'react';
/** Weather for the page: the four skies the visitor can pick, in the shape of the app's own reading. */
const H = 3600_000, subs = new Set<() => void>();
export type Pick = 'clear' | 'rain' | 'snow' | 'night';
/** Day on the light page, evening or night on the dark one. "Night" is the clear sky after dark. */
const SKY: Record<string, any> = {
  clear: { mood: 'clear', icon: 'clear', tempC: 23, hi: 26, lo: 17, hour: 13 }, night: { mood: 'clear-night', icon: 'clear-night', tempC: 9, hi: 18, lo: 8, hour: 22 },
  rain: { mood: 'rain', icon: 'rain', tempC: 14, hi: 17, lo: 12, hour: 15 }, 'rain-dark': { mood: 'rain', icon: 'rain', tempC: 13, hi: 17, lo: 12, hour: 19 },
  snow: { mood: 'snow', icon: 'snow', tempC: -2, hi: 1, lo: -5, hour: 9 }, 'snow-dark': { mood: 'snow', icon: 'snow', tempC: -4, hi: 1, lo: -6, hour: 22 },
};
/** A part that always shows the day (the alert-time step, a morning screen with dark lettering). */
export const DayOnly = createContext(false);
/** Every hour from yesterday to tomorrow: warmest at 14:00, coldest before dawn; a clear sky turns into a clear night. */
const points = (w: any, now: number) => Array.from({ length: 55 }, (_, i) => { const h = (w.hour + i - 18 + 48) % 24, clear = w.mood.startsWith('clear'); return { at: new Date(now + (i - 18) * H), tempC: Math.round(w.lo + (w.hi - w.lo) * (0.5 + 0.5 * Math.cos(((h - 14) / 12) * Math.PI))), mood: clear ? (h >= 6 && h < 19 ? 'clear' : 'clear-night') : w.mood }; });
let dark = false, pick: Pick = 'clear', here: any, day: any;
const make = () => { here = read(pick, dark); day = read(pick === 'night' ? 'clear' : pick, false); };
const read = (pick: Pick, dark: boolean) => {
  const w = (dark && SKY[pick + '-dark']) || SKY[pick], now = Date.now(), n = dark, d = new Date(now), city = document.documentElement.lang === 'ko' ? '마포구' : 'Mapo';
  const utc = d.getUTCHours() * 3600 + d.getUTCMinutes() * 60;
  return { status: 'ready', coords: null, cell: 'x', place: { city, district: city }, forecast: { ...w, city, humidity: 48, feelsLikeC: w.tempC - 1, points: points(w, now), timezoneOffset: w.hour * 3600 + 600 - utc,
    sunrise: n ? now - 14 * H : now - 5 * H, sunset: n ? now - 3 * H : now + 5 * H } };
};
make();
export const setSky = (p: Pick, d: boolean) => { pick = p; dark = d; make(); subs.forEach((f) => f()); };
export const getPick = () => pick, darkNow = () => dark;
export const usePick = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => pick);
export const useDark = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => dark);
export const useHere = () => { const d = useContext(DayOnly); return ({ here: useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => (d ? day : here)), allow: async () => true, reload: async () => true }); };
export const getHere = () => here, hereNow = () => here.forecast, onHere = () => () => undefined, refreshHere = () => undefined, resetHere = () => undefined;
export const placeLabel = (p: any) => p?.district ?? p?.city ?? '';
