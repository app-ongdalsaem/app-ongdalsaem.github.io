import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Pause, Play, Plus, RotateCcw } from 'app/src/components/icons/ongdal';
import { AcornTag, SaveTag, WeatherTag } from 'app/src/components/PhotoTags';
import { Chip } from 'app/src/components/Chip';
import { Icon } from 'app/src/components/Icon';
import { PressableDip } from 'app/src/components/PressableDip';
import { Text } from 'app/src/components/Text';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import en from 'app/src/i18n/en.json';
import koStrings from 'app/src/i18n/ko.json';
import { BACKDROPS, backdropKey, elevation, radius, space, ThemeProvider, useTheme, WEATHER_ICON } from 'app/src/theme';
import { WEATHER_FX_HEIGHT, WASH_BASE_HEIGHT } from 'app/src/lib/weatherBackdrop';
import { mealTimeline } from 'app/src/lib/meals';
import { pickForSlot, type Ctx, type PoolDish } from 'app/src/services/recommend';
import { tempAt } from 'app/src/services/weather';
import { clockShift, hourAt, noCoffeeAt } from 'app/src/lib/mealFit';
import { pickFresh, roundsAgo, withRound, type Rounds } from 'app/src/lib/freshPicks';
import { sameDish, withoutDishes } from 'app/src/lib/sameDish';
import { festiveOn } from 'app/src/lib/festive';
import { HOLIDAY_DATES } from 'app/src/lib/holidayDates';
import { pool } from './pool';
import { fullDate, localDay, timeAgo } from 'app/src/lib/time';
import { addTime, fmt, pauseTimer, resetTimer, resumeTimer, secondsLeft, setTimeLeft, startTimer, useNow, useTimers } from 'app/src/lib/timers';
import { FadingMoodGradient } from 'app/src/components/MoodGradient';
import { WeatherMoodLayer } from 'app/src/components/WeatherMoodLayer';
import { dateLineOf, useScreenWeather, WASH_OPACITY, WeatherHead } from 'app/src/components/ScreenHeader';
import { WeatherCard } from 'app/src/components/home/WeatherCard';
import { AteLog } from 'app/src/components/profile/AteLog';
import { Fridge } from './fridge';
import { NAME, PHOTO, ko, questions, say } from './samples';
import { Screen, Seen } from './seen';
import { loadWaterGauge } from './stubs/native';
import { setSky, useDark, useHere, usePick } from './stubs/here';

const strings: any = structuredClone(koStrings);
Object.assign(strings.notify, { title: '오늘의 추천을\n받을 시간', body: '매일 이 시간에 오늘 날씨에 맞는 한 끼를 보내 드립니다. 설정에서 바꿀 수 있습니다.' });
i18n.use(initReactI18next).init({ lng: ko ? 'ko' : 'en', fallbackLng: 'en', resources: { en: { translation: en }, ko: { translation: strings } }, interpolation: { escapeValue: false }, returnNull: false });

// ── The page's own sky: the app's mood wash and weather motion, on the page's background. ──
function Sky({ base = ['#ffffff', '#0d1216'] }: { base?: string[] }) {
  const dark = useDark(), seen = useSeen(), { width, tall } = useScreen() as any;
  const { mood } = useScreenWeather(), phase = dark ? 'night' : 'day', key = backdropKey(mood, phase);
  return (
    <>
      <FadingMoodGradient key={dark ? 'd' : 'l'} id={key} spec={BACKDROPS[key]} opacity={WASH_OPACITY} base={base[+dark]} extend={Math.max(1, tall / WASH_BASE_HEIGHT)} />
      <WeatherMoodLayer mood={mood} timeOfDay={phase} phase={phase} running={seen} width={width} height={WEATHER_FX_HEIGHT} />
    </>
  );
}

/** Home's weather head: "Clear night", the temperature, the live icon, high and low. */
function Head() {
  const { here } = useHere(), dark = useDark(), pick = usePick(), { mood } = useScreenWeather();
  return <WeatherHead forecast={here.forecast} mood={mood} place={here.place.district} light={dark} muted={dark ? 'fg/on-photo-secondary' : undefined} style={{ alignItems: 'center', gap: 3 }} key={pick + dark} />;
}

// ── App screens ──
/**
 * Home's weather card with the app's own recommendation (home.tsx pickSlots → services/recommend pickForSlot): the closest weather and
 * temperature first, only what suits the meal, no coffee at night, no food twice, a special day's dishes on that day. ↻ = dishes not seen yet.
 */
function Meals() {
  const pick = usePick(), dark = useDark();
  return <Picks key={pick + dark} />;
}
function Picks() {
  const { here } = useHere(), { t } = useTranslation(), f = here.forecast, offset = f.timezoneOffset, country = 'KR';
  const now = useMemo(() => new Date(), []), timeline = useMemo(() => mealTimeline(now, clockShift(now, offset)), []);
  const [rounds, setRounds] = useState<Rounds>([]), [over, setOver] = useState(false), [open, setOpen] = useState(1);
  const ctxAt = (at: Date, isNow: boolean): Ctx => ({
    mood: isNow ? f.mood : f.points.reduce((b: any, p: any) => (Math.abs(+p.at - +at) < Math.abs(+b.at - +at) ? p : b)).mood, tempC: isNow ? f.tempC : tempAt(f, at), country,
    festive: festiveOn(HOLIDAY_DATES, localDay(new Date(+at + clockShift(at, offset))), country),
  });
  const fresh = (list: PoolDish[], meal: any, ctx: Ctx, ago: ReadonlyMap<string, number>) => {
    const hit = pickFresh(ago, (ex) => pickForSlot(list, meal, ctx, ex));
    if (hit || !ago.size) return hit;
    const any = { ...ctx, mood: null }, near = list.filter((d) => Math.abs(d.tempC! - ctx.tempC!) <= 6);
    return pickFresh(ago, (ex) => pickForSlot(near, meal, any, ex) ?? pickForSlot(list, meal, any, ex)) ?? pickForSlot(list, meal, ctx, new Set());
  };
  const choose = (seen: ReadonlyMap<string, number>) => {
    const taken: PoolDish[] = [];
    return timeline.map((s) => {
      const list = withoutDishes(noCoffeeAt(hourAt(s.at, offset)) ? pool.filter((d) => !d.coffee) : pool, taken.map((d) => d.name));
      const d = fresh(list, s.meal, ctxAt(s.at, s.isNow), seen);
      if (d) taken.push(d);
      return d;
    });
  };
  const ago = useMemo(() => roundsAgo(pool, rounds, sameDish), [rounds]), dishes = useMemo(() => choose(ago), [ago]);
  const next = () => {
    const to = withRound(rounds, dishes.filter((d): d is PoolDish => !!d)), after = roundsAgo(pool, to, sameDish);
    setOver(choose(after).every((d) => !d || ago.has(d.id))); setRounds(to);
  };
  const slots = timeline.map((s, i) => { const c = ctxAt(s.at, s.isNow); return { meal: s.meal, isNow: s.isNow, tempC: c.tempC!, mood: c.mood!, photo: dishes[i] ? { uri: dishes[i]!.photo } : null }; });
  const d = dishes[open];
  const footer = (
    <View accessibilityLiveRegion="polite" style={{ gap: space[4], minHeight: 44 }}>
      {d ? <Text variant="Body/M Strong" numberOfLines={1}>{d.name}</Text> : null}
      {d ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[4] }}>
        <Icon icon={(WEATHER_ICON as any)[d.mood!]} size={14} color="fg/muted" />
        <Text variant="Caption" color="fg/muted" numberOfLines={1}>{over ? t('home.picksExhausted') : `${t(`weather.${d.mood}`)} ${d.tempC}° · ${t('home.acorns', { count: d.acorns })}`}</Text>
      </View> : null}
    </View>);
  const Card = WeatherCard as any;
  return <Card date={dateLineOf(new Date())} dateLabel={fullDate()} slots={slots} onRefresh={next} onOpen={setOpen} footer={footer} />;
}

/** The daily pick's time wheel (setup/notify.tsx): 46 a row, five rows, the middle one framed. */
const TIMES = Array.from({ length: 48 }, (_, i) => [Math.floor(i / 2), i % 2 ? 30 : 0]), ROW = 46, PAD = ROW * 2;
function Wheel() {
  const { color } = useTheme(), [index, setIndex] = useState(16), list = useRef<any>(null);
  useEffect(() => { list.current?.scrollTo({ y: 16 * ROW, animated: false }); }, []);
  const go = (i: number) => { const to = Math.max(0, Math.min(TIMES.length - 1, i)); setIndex(to); list.current?.scrollTo({ y: to * ROW, animated: true }); };
  const label = ([h, m]: number[]) => { const d = new Date(); d.setHours(h, m, 0, 0); return d.toLocaleTimeString(i18n.language, { hour: 'numeric', minute: '2-digit' }); };
  return (
    <View style={{ height: ROW * 5 }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: PAD, height: ROW, borderRadius: radius.md, borderWidth: 1, backgroundColor: color('bg/subtle'), borderColor: color('border/default') }} />
      <ScrollView ref={list} showsVerticalScrollIndicator={false} snapToInterval={ROW} decelerationRate="fast" contentContainerStyle={{ paddingVertical: PAD }} scrollEventThrottle={16}
        onScroll={(e) => { const i = Math.max(0, Math.min(TIMES.length - 1, Math.round(e.nativeEvent.contentOffset.y / ROW))); if (i !== index) setIndex(i); }}>
        {TIMES.map((time, i) => { const d = Math.abs(i - index); return (
          <Pressable key={i} accessibilityRole="button" accessibilityState={{ selected: !d }} tabIndex={d > 2 ? -1 : 0} onPress={() => go(i)} style={{ height: ROW, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant={d === 0 ? 'Title/L' : 'Body/L'} color={d === 0 ? 'fg/default' : 'fg/muted'} style={{ opacity: d === 0 ? 1 : d === 1 ? 0.7 : 0.4 }}>{label(time)}</Text>
          </Pressable>); })}
      </ScrollView>
    </View>
  );
}

/** A shared dish: the photo with the app's weather, acorn and save tags. */
const SHARED: Record<string, any> = {
  jjigae: { mood: 'rain', tempC: 14, acorns: 12, who: say('daniel', '도윤'), meta: say('Mapo · 40m', '마포구 · 40분 전') },
  tteokguk: { mood: 'snow', tempC: -2, acorns: 27, who: say('minji', '민지'), meta: say('Mapo · 2h', '마포구 · 2시간 전') },
  pasta: { mood: 'clear', tempC: 23, acorns: 8, who: say('sora', '소라'), meta: say('Mapo · 1d', '마포구 · 1일 전') },
};
function Dish({ k }: { k: string }) {
  const d = SHARED[k], small = useScreen().width < 200, [given, give] = useState(false), [saved, save] = useState(false), { t } = useTranslation();
  return (
    <View style={StyleSheet.absoluteFill}>
      <Image source={{ uri: PHOTO[k] }} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View style={{ position: 'absolute', left: space[16], top: space[16] }}><WeatherTag size={small ? 'L' : 'XXL'} mood={d.mood} tempC={d.tempC} condition={t(`weather.${d.mood}`)} /></View>
      <View style={{ position: 'absolute', left: space[16], right: space[16], bottom: space[16], flexDirection: 'row', justifyContent: 'space-between' }}>
        <PressableDip accessibilityRole="button" accessibilityLabel={t('home.acorns', { count: d.acorns + +given })} accessibilityState={{ selected: given }} hitSlop={8} onPress={() => give(!given)}><AcornTag count={d.acorns + +given} given={given} /></PressableDip>
        <SaveTag saved={saved} onPress={() => save(!saved)} />
      </View>
    </View>
  );
}
function By({ k }: { k: string }) {
  const { color } = useTheme(), d = SHARED[k];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[10] }}>
      <View style={{ width: 40, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: color('bg/accent-subtle') }}><Text variant="Caption Strong" color="fg/accent">{d.who[0].toUpperCase()}</Text></View>
      <View style={{ gap: space[4], flex: 1 }}><Text variant="Body/M Strong" numberOfLines={1}>{NAME[k]}</Text><Text variant="Caption" color="fg/muted" numberOfLines={1}>{`${d.who} · ${d.meta}`}</Text></View>
    </View>
  );
}

const FridgePart = () => <Fridge width={useScreen().width} />;
/** A hair narrower than its box, so seven whole-pixel columns always fit. */
const Diary = () => <View style={{ width: useScreen().width - 4 }}><AteLog /></View>;

/** The questions board (app/questions.tsx): category chips and the question rows. */
function Ask() {
  const { color } = useTheme(), { t } = useTranslation(), [cat, setCat] = useState<string | null>(null), all = useMemo(questions, []);
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[8], paddingBottom: space[16] }}>
        <Chip label={t('community.all')} selected={!cat} onPress={() => setCat(null)} />
        {['recipe', 'restaurant', 'groceries'].map((c) => <Chip key={c} label={t(`ask.categories.${c}`)} selected={cat === c} onPress={() => setCat(c)} />)}
      </View>
      {all.filter((q) => !cat || q.category === cat).map((q) => { const [title, preview] = q.body.split('\n'); return (
        <View key={q.id} style={{ borderTopWidth: 1, borderColor: color('border/default'), paddingVertical: space[24], gap: space[8] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[16] }}>
            <View style={{ flex: 1, gap: space[4] }}><Text variant="Title/M">{title}</Text>{preview ? <Text variant="Body/M" color="fg/secondary">{preview}</Text> : null}</View>
            {q.imageUrl ? <Image source={{ uri: q.imageUrl }} style={{ width: 72, height: 72, borderRadius: radius.md }} contentFit="cover" /> : null}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[4] }}>
            <Text variant="Caption" color="fg/muted">{[q.place, timeAgo(q.createdAt, t), t('questions.answers', { count: q.answers })].join(' · ') + ' ·'}</Text>
            <Icon icon={(WEATHER_ICON as any)[q.mood]} size={14} color="fg/muted" />
            <Text variant="Caption" color="fg/muted">{`${t(`weather.${q.mood}`)} ${q.tempC}°`}</Text>
          </View>
        </View>); })}
    </View>
  );
}

/** The kitchen timer as a whole basin: the app's water, falling with the time. Tap the water and it moves. */
const WaterBasin = loadWaterGauge()!.WaterGauge as any;
let timed = false;
function Timer() {
  const { color } = useTheme(), { t } = useTranslation(), seen = useSeen(), { width, tall } = useScreen() as any;
  const timers = useTimers(), now = useNow(seen && timers.some((x: any) => x.endAt != null)), f = timers[0];
  useEffect(() => { if (!seen || timed) return; timed = true; startTimer(say('Simmer the broth on low heat', '약한 불에서 육수 끓이기'), 720, { foodId: '1', dishName: NAME.tteokguk, step: 2, stepCount: 4 }).then((id: string) => setTimeLeft(id, 498, true)).catch(() => undefined); }, [seen]);
  if (!f) return null;
  const left = secondsLeft(f, now), done = left === 0, running = f.endAt != null && !done;
  const round = (icon: any, label: string, onPress: () => void, primary?: boolean) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }: any) => [{ width: 48, height: 48, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' }, primary ? { backgroundColor: color('bg/primary') } : [{ backgroundColor: color('bg/subtle'), borderColor: color('border/default'), borderWidth: 1 }, elevation['Elevation/1 Low']], pressed && { opacity: 0.85 }]}>
      <Icon icon={icon} size={22} color={primary ? 'fg/on-primary' : 'fg/default'} />
    </Pressable>);
  return (
    <WaterBasin width={width} height={tall} endAt={f.endAt} leftSec={left} totalSec={Math.max(f.totalSec, left)} done={done} onComplete={() => undefined}>
      <View pointerEvents="box-none" style={{ alignItems: 'center', gap: space[20], marginTop: Math.round(tall * 0.3) }}>
        <View style={[{ alignItems: 'center', gap: space[8], paddingHorizontal: space[32], paddingVertical: space[16], borderRadius: radius.xl, minWidth: 240, backgroundColor: color('glass/surface') }, elevation['Elevation/1 Low']]}>
          <Text variant="Numeric/Timer" numberOfLines={1} style={{ fontVariant: ['tabular-nums'] }}>{fmt(left)}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[4] }}>
            {[1, 2, 3, 4].map((i) => <View key={i} style={{ width: i === 2 ? 16 : 6, height: 6, borderRadius: radius.full, backgroundColor: color(i <= 2 ? 'bg/primary' : 'border/default') }} />)}
            <Text variant="Caption Strong" color="fg/secondary" style={{ marginLeft: space[4] }}>{t('timer.step', { n: 2, total: 4 })}</Text>
          </View>
          <Text variant="Body/M" color="fg/secondary">{f.label}</Text>
        </View>
        <View style={{ width: 200, flexDirection: 'row', justifyContent: 'space-between' }}>
          {round(RotateCcw, t('timer.reset'), () => resetTimer(f.id))}
          {round(running ? Pause : Play, t(running ? 'timer.pause' : 'timer.resume'), () => (running ? pauseTimer(f.id) : resumeTimer(f.id)), true)}
          <View>
            {round(Plus, t('timer.plus15Label'), () => addTime(f.id, 15))}
            <View pointerEvents="none" style={{ position: 'absolute', right: -12, top: -12, width: 30, height: 30, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: color('bg/emphasis') }}><Text variant="Tab label">15s</Text></View>
          </View>
        </View>
      </View>
    </WaterBasin>
  );
}

// ── Mounting ──
import { useContext } from 'react';
const useSeen = () => useContext(Seen), useScreen = () => useContext(Screen);
class Safe extends Component<{ children: ReactNode; el: HTMLElement }, { bad: boolean }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } componentDidCatch(e: unknown) { console.warn(e); this.props.el.dataset.failed = ''; } render() { return this.state.bad ? null : this.props.children; } }
const NONE = { top: 0, bottom: 0, left: 0, right: 0 };
/** One live piece of the page. It fills its box, or (auto) sets the box's height. Moves only while it is on screen. */
function Part({ el, children, auto }: { el: HTMLElement; children: ReactNode; auto?: boolean }) {
  const dark = useDark(), [seen, setSeen] = useState(false), [[w, h], setBox] = useState([el.clientWidth, el.clientHeight]);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '80px' }); io.observe(el); const ro = new ResizeObserver(() => setBox([el.clientWidth, el.clientHeight])); ro.observe(el); return () => { io.disconnect(); ro.disconnect(); }; }, [el]);
  return w ? (
    <Safe el={el}><Screen.Provider value={{ width: w, height: 844, scale: devicePixelRatio, fontScale: 1, tall: h } as any}><Seen.Provider value={seen}><ThemeProvider {...({ scheme: dark ? 'dark' : 'light' } as any)}><SafeAreaInsetsContext.Provider value={NONE}>
      <GestureHandlerRootView style={auto ? { width: '100%', flex: undefined } as any : StyleSheet.absoluteFill}>{children}</GestureHandlerRootView>
    </SafeAreaInsetsContext.Provider></ThemeProvider></Seen.Provider></Screen.Provider></Safe>
  ) : null;
}
const PARTS: Record<string, [(k: string) => ReactNode, boolean?]> = {
  sky: [() => <Sky />], wash: [() => <Sky base={['#f1f6f5', '#1d2125']} />], head: [() => <Head />], meals: [() => <Meals />, true], wheel: [() => <Wheel />, true],
  dish: [(k) => <Dish k={k} />], by: [(k) => <By k={k} />, true], ask: [() => <Ask />, true], timer: [() => <Timer />], diary: [() => <Diary />, true], fridge: [() => <FridgePart />, true],
};
export function mount(pick: any, dark: boolean) {
  setSky(pick, dark);
  document.querySelectorAll<HTMLElement>('[data-app]').forEach((el) => { const [node, auto] = PARTS[el.dataset.app!]; el.textContent = ''; createRoot(el).render(<Part el={el} auto={auto}>{node(el.dataset.k ?? '')}</Part>); });
}
export { setSky };
