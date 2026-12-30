// The app's fridge (components/profile/FridgeList) laid out for a page: its stores, ingredient matching, storage rules, chips,
// boxes, photo cards and shopping list (a cart that opens a sheet), with mouse and touch dragging in place of the phone's gestures.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import kept from '@react-native-async-storage/async-storage';
import { addFridge, removeFridge, setFridgeZone, useFridge, type FridgeZone } from 'app/src/lib/fridge';
import { addShopping, removeShopping, restoreShopping, takeShopping, useShopping } from 'app/src/lib/shopping';
import { findIngredient, matchRecipes, storageZone } from 'app/src/lib/ingredientMatch';
import { PhotoCard } from 'app/src/components/community/Parts';
import { ShoppingNote, shoppingLine } from 'app/src/components/profile/ShoppingNote';
import { ShoppingCartButton } from 'app/src/components/profile/ShoppingSheet';
import { Button } from 'app/src/components/Button';
import { Chip } from 'app/src/components/Chip';
import { Input } from 'app/src/components/Input';
import { PressableDip } from 'app/src/components/PressableDip';
import { RefreshButton } from 'app/src/components/RefreshButton';
import { Text } from 'app/src/components/Text';
import { elevation, radius, space, ThemeProvider, useTheme, TILE_GAP } from 'app/src/theme';
import { Sheet } from './dialog';
import { recipes } from './pool';
import { say } from './samples';

const AsyncStorage = (kept as any).default ?? kept;   // this visit's memory
const ZONES: FridgeZone[] = ['fridge', 'freezer', 'room'];
const ago = (days: number) => new Date(Date.now() - days * 86400_000).toISOString();
// What a visitor finds inside; kept for this visit only.
const START: [string, FridgeZone, number][] = [['Kimchi', 'fridge', 12], ['Tofu', 'fridge', 1], ['Eggs', 'fridge', 3], ['Green onion', 'fridge', 2], ['Butter', 'fridge', 6], ['Pork belly', 'freezer', 4], ['Shrimp', 'freezer', 9], ['Garlic', 'room', 5], ['Onion', 'room', 5], ['Potato', 'room', 2], ['Spaghetti', 'room', 3]];
AsyncStorage.setItem('ongdalsaem.fridge', JSON.stringify(START.map(([name, zone, d], i) => ({ id: `f${i}`, name, zone, addedAt: ago(d) }))));
AsyncStorage.setItem('ongdalsaem.shopping', JSON.stringify([['Tomatoes', '4'], ['Basil', '1 bunch'], ['Cheese', '100 g'], ['Milk', '1 L']].map(([name, amount], i) => ({ id: `s${i}`, name, amount, checked: false }))));

/** The page is a taste of the app: this many ingredients can be typed in per visit, fridge and shopping list together. */
const TYPED_MAX = 5, NAME_MAX = 30;
const WORDS = [...new Set(recipes.flatMap((r) => r.ingredients))];
const one = (w: string) => w.trim().toLowerCase().replace(/ies$/, 'y').replace(/(o|s|x|ch|sh)es$/, '$1').replace(/s$/, '');
/** "strawberry" → "Strawberries": the way the sample recipes write it, so the match counts it. */
const known = (name: string) => WORDS.find((w) => findIngredient(name, [w]) >= 0) ?? WORDS.find((w) => one(w) === one(name)) ?? name;

type Drag = { id: string; name: string; from: FridgeZone; x: number; y: number };
const zoneAt = (x: number, y: number) => ((document.elementFromPoint(x, y)?.closest('[data-zone]') as HTMLElement | null)?.dataset.zone ?? null) as FridgeZone | null;

type Ask = { title: string; does: { label: string; run: () => void; away?: boolean }[] };
const MIN_ROWS = 6;   // as in the app's sheet

export function Fridge({ width }: { width: number }) {
  const { t } = useTranslation(), { color } = useTheme();
  const items = useFridge(), shopping = useShopping();
  const [zone, setZone] = useState<FridgeZone>('fridge'), [name, setName] = useState(''), [asking, setAsking] = useState<Ask | null>(null);
  const [open, setOpen] = useState(false), [want, setWant] = useState('');
  const [page, setPage] = useState(0), [said, setSaid] = useState<{ text: string; undo?: () => void; cook?: boolean; note?: boolean } | null>(null);
  const [typed, setTyped] = useState(0), [fresh, setFresh] = useState<string | null>(null), full = typed >= TYPED_MAX;
  const wide = width >= 900, small = width < 620, cols = width >= 1080 ? 5 : 4, shown = wide ? cols : 5;

  // The app's own order; the dishes that use what was just typed in come before it, so the change shows at once.
  const ranked = useMemo(() => {
    const all = matchRecipes(items.map((i) => known(i.name)), recipes);
    if (!fresh || !items.some((i) => i.name === fresh)) return all;
    const uses = (m: (typeof all)[number]) => findIngredient(known(fresh), m.food.ingredients) >= 0;
    return [...all.filter(uses), ...all.filter((m) => !uses(m))];
  }, [items, fresh]);
  const names = items.map((i) => i.name).sort().join('|');
  useEffect(() => { setPage(0); }, [names]);
  const pages = Math.max(1, Math.ceil(ranked.length / shown)), at = page % pages, matches = ranked.slice(at * shown, at * shown + shown);

  const add = () => {
    const n = name.trim(); if (!n || full) return;
    addFridge(n, zone); setName(''); setTyped(typed + 1); setFresh(n);
    const uses = recipes.filter((r) => findIngredient(known(n), r.ingredients) >= 0).length;
    setSaid({ note: true, text: uses ? say(`${uses} ${uses === 1 ? 'dish' : 'dishes'} with ${n}, shown first`, `${n} 들어간 요리 ${uses}개를 먼저 보여 줍니다`) : say(`No sample dish here uses ${n}. The app has more recipes.`, `이 페이지의 예시 요리에는 ${n}이(가) 없습니다. 앱에는 레시피가 더 많습니다.`) });
  };
  const addWant = () => { if (!want.trim() || full) return; addShopping([{ name: want.trim() }]); setWant(''); setTyped(typed + 1); };
  const limit = say(`That’s ${TYPED_MAX} on this page. Add more in the app.`, `이 페이지에서는 ${TYPED_MAX}개까지 넣을 수 있습니다. 더 넣으려면 앱에서.`);
  const askChip = (it: (typeof items)[number]) => setAsking({ title: it.name, does: [
    { label: t('dish.addToShopping'), run: () => { removeFridge(it.id); addShopping([{ name: it.name }]); } },
    { label: t('fridge.remove', { name: it.name }), run: () => removeFridge(it.id), away: true }] });
  const askLine = (it: (typeof shopping)[number]) => setAsking({ title: shoppingLine(it), does: [
    { label: t(`shopping.to.${storageZone(it.name)}`), run: () => { removeShopping(it.id); addFridge(it.name, storageZone(it.name)); } },
    { label: t('shopping.remove', { name: it.name }), run: () => removeShopping(it.id), away: true }] });
  const share = () => navigator.share({ text: `${t('fridge.shoppingZone')}\n${shopping.map((it) => `- ${shoppingLine(it)}`).join('\n')}` }).catch(() => undefined);

  // Drag a chip to another box: at once with a mouse, after a short hold with a finger (as in the app).
  const [drag, setDrag] = useState<Drag | null>(null), [over, setOver] = useState<FridgeZone | null>(null), dragged = useRef(0);
  const grab = (d: Omit<Drag, 'x' | 'y'>) => (e: React.PointerEvent) => {
    if (e.button) return;
    const x0 = e.clientX, y0 = e.clientY, touch = e.pointerType !== 'mouse'; let on = false;
    const start = (x: number, y: number) => { on = true; setDrag({ ...d, x, y }); setOver(d.from); };
    const hold = touch ? setTimeout(() => start(x0, y0), 300) : 0;
    const move = (m: PointerEvent) => {
      if (!on) { if (Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return; if (touch) return end(); start(m.clientX, m.clientY); }
      setDrag({ ...d, x: m.clientX, y: m.clientY }); setOver(zoneAt(m.clientX, m.clientY));
    };
    const still = (m: TouchEvent) => { if (on) m.preventDefault(); };
    const end = () => { clearTimeout(hold); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', end); document.removeEventListener('touchmove', still); setDrag(null); setOver(null); };
    const up = (m: PointerEvent) => {
      const to = on ? zoneAt(m.clientX, m.clientY) : null; if (on) dragged.current = Date.now(); end();
      if (!to || to === d.from) return;
      setFridgeZone(d.id, to);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', end); document.addEventListener('touchmove', still, { passive: false });
  };
  const tapped = (run: () => void) => () => { if (Date.now() - dragged.current > 350) run(); };

  const label = (z: FridgeZone) => t(z === 'room' ? 'fridge.roomShort' : `fridge.${z}Zone`);
  const bought = () => {
    const taken = takeShopping(shopping.map((i) => i.id)), zones = taken.map((i) => storageZone(i.name));
    const ids = taken.map((it, i) => addFridge(it.name, zones[i])).filter((id): id is string => !!id);
    const where = ZONES.map((z) => [z, zones.filter((x) => x === z).length] as const).filter(([, n]) => n).map(([z, n]) => `${label(z)} ${n}`).join(' · ');
    setSaid({ text: `${t('shopping.putAway', { count: taken.length })}: ${where}`, undo: () => { ids.forEach(removeFridge); restoreShopping(taken); setSaid(null); } });
  };
  const buy = (m: (typeof matches)[number]) => { if (!m.missing.length) return; addShopping(m.missing.map((n) => ({ name: n }))); setSaid({ text: t('shopping.added', { n: m.missing.length }), cook: true }); };

  const box = (z: FridgeZone, children: ReactNode, style?: any) => {
    const lit = !!drag && over === z && z !== drag.from;
    return <div key={z} data-zone={z} style={{ flex: wide ? 1 : undefined, minWidth: 0, borderRadius: radius.input, padding: space[16], minHeight: wide ? 168 : 96, transition: 'background .2s,box-shadow .2s', background: color(lit || z === zone ? 'bg/accent-subtle' : 'bg/subtle'), boxShadow: `inset 0 0 0 ${lit ? 2 : 1}px ${color(lit ? 'fg/accent' : 'border/default')}`, ...style }}>{children}</div>;
  };
  const cardW = wide ? Math.floor((width - TILE_GAP * (cols - 1)) / cols) : small ? 230 : 250, cardH = Math.round(cardW * 1.45);

  const cards = matches.map((m) => (
    <PhotoCard key={m.food.id} photo={m.food.photo!} width={cardW} height={cardH} label={m.missing.length ? `${m.food.name}, ${t('dish.addToShopping')}` : m.food.name} onPress={() => buy(m)} style={{ padding: space[16], justifyContent: 'flex-end' }}>
      <View style={{ gap: space[4] }}>
        <Text variant="Title/S" color="fg/on-photo" numberOfLines={2}>{m.food.name}</Text>
        <Text variant="Caption Strong" color="fg/on-photo">{t('fridge.haveCount', { have: m.have, total: m.total })}</Text>
        <Text variant="Caption" color="fg/on-photo-secondary" numberOfLines={1}>{m.missing.length ? t('fridge.needs', { items: m.missing.slice(0, 2).join(', ') }) : '\u00a0'}</Text>
      </View>
    </PhotoCard>));

  return (
    <View style={{ gap: space[12] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="Title/M">{t(['profile.tabs.fridge', 'diary.tabs.fridge'])}</Text>
        <ShoppingCartButton ink={null} onPress={() => { setSaid(null); setOpen(true); }} />
      </View>
      <View style={{ flexDirection: small ? 'column' : 'row', gap: space[8] }}>
        <View style={{ flexDirection: 'row', gap: space[4], width: small ? undefined : wide ? 400 : 372 }}>
          {ZONES.map((z) => { const on = z === zone; return (
            <PressableDip key={z} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setZone(z)}
              style={[{ flex: 1, height: 56, flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center', borderRadius: radius.input, paddingHorizontal: space[8] }, on ? { backgroundColor: color('bg/inverse') } : { backgroundColor: color('bg/subtle'), borderWidth: 1, borderColor: color('border/default') }]}>
              <Text variant="Button/M" color={on ? 'fg/inverse' : 'fg/default'} numberOfLines={1}>{label(z)}</Text>
              <Text variant="Button/M" color={on ? 'fg/inverse' : 'fg/default'}>{String(items.filter((i) => i.zone === z).length)}</Text>
            </PressableDip>); })}
        </View>
        <View style={{ flexDirection: 'row', gap: space[8], flex: small ? undefined : 1 }}>
          <View style={{ flex: 1 }}><Input height={56} value={name} onChangeText={setName} placeholder={full ? limit : t('fridge.placeholder')} editable={!full} maxLength={NAME_MAX} accessibilityLabel={t('fridge.placeholder')} onSubmitEditing={add} /></View>
          <Button label={t('fridge.add')} size="M" onPress={add} disabled={full || !name.trim()} style={{ height: 56, borderRadius: radius.input }} />
        </View>
      </View>

      <div style={{ display: 'flex', flexDirection: wide ? 'row' : 'column', gap: space[12] }}>
        {ZONES.map((z) => box(z, <>
          <Text variant="Caption Strong" color="fg/secondary">{t(`fridge.${z}Zone`)}</Text>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: space[8], marginTop: space[10] }}>
            {items.filter((i) => i.zone === z).map((it) => (
              <div key={it.id} className="chip" onPointerDown={grab({ id: it.id, name: it.name, from: z })} style={{ opacity: drag?.id === it.id ? 0.3 : 1 }}>
                <Chip label={it.name} borderColor={Date.now() - Date.parse(it.addedAt) > 7 * 86400_000 ? 'fg/accent' : undefined} accessibilityLabel={it.name} onPress={tapped(() => askChip(it))} />
              </div>))}
            {items.some((i) => i.zone === z) ? null : <Text variant="Body/S" color="fg/muted">{t('fridge.empty')}</Text>}
          </div></>))}
      </div>

      <div style={{ marginTop: space[24], minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[8], marginBottom: said?.note ? 0 : space[12], minHeight: 32 }}>
          <View style={{ flex: 1 }}><Text variant="Title/M">{t('fridge.canCook')}</Text></View>
          {/* the icon itself, not its 32 button, ends at the page edge */}
          {ranked.length > shown ? <View style={{ marginRight: -8 }}><RefreshButton label={t('fridge.refreshCook')} onPress={() => setPage(at + 1)} bare /></View> : null}
        </View>
        <View accessibilityLiveRegion="polite">{said?.note ? <Text variant="Body/S" color="fg/secondary" style={{ marginBottom: space[12] }}>{said.text}</Text> : null}</View>
        {!matches.length ? <Text variant="Body/S" color="fg/muted">{t('fridge.canCookEmpty')}</Text>
          : wide ? <View style={{ flexDirection: 'row', gap: TILE_GAP }}>{cards}</View>
          : <ScrollView key={`${names}|${at}`} horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: 'calc(-1 * var(--edge))' as any }} contentContainerStyle={{ gap: TILE_GAP, paddingHorizontal: 'var(--edge)' as any }}>{cards}</ScrollView>}
        <View accessibilityLiveRegion="polite" style={{ marginTop: space[12], minHeight: 20, flexDirection: 'row', flexWrap: 'wrap', gap: space[8] }}>
          {said?.cook ? <><Text variant="Caption" color="fg/secondary">{said.text}</Text>
            <PressableDip accessibilityRole="button" hitSlop={8} onPress={() => { setSaid(null); setOpen(true); }}><Text variant="Caption Strong" color="fg/accent">{t('fridge.shoppingZone')}</Text></PressableDip></> : null}
        </View>
      </div>

      {open ? <Sheet label={t('fridge.shoppingZone')} onClose={() => { setOpen(false); setSaid(null); }}>
        <View style={{ gap: space[16] }}>
          <View style={{ flexDirection: 'row', gap: space[8] }}>
            <View style={{ flex: 1 }}><Input height={56} value={want} onChangeText={setWant} placeholder={t('fridge.shoppingPlaceholder')} helper={full ? limit : undefined} editable={!full} maxLength={NAME_MAX} accessibilityLabel={t('fridge.shoppingPlaceholder')} onSubmitEditing={addWant} /></View>
            <Button label={t('fridge.add')} size="M" onPress={addWant} disabled={full || !want.trim()} style={{ height: 56, borderRadius: radius.input }} />
          </View>
          <ThemeProvider>{/* white paper, day and night */}
            <ShoppingNote items={shopping} onItemPress={askLine} itemHint={t('shopping.boughtHint')} minRows={MIN_ROWS} empty={t('fridge.shoppingEmpty')} />
          </ThemeProvider>
          <View style={{ flexDirection: 'row', gap: space[6] }}>
            {'share' in navigator ? <Button label={t('shopping.shareList')} variant="Secondary" size="M" disabled={!shopping.length} onPress={share} style={{ flex: 1 }} /> : null}
            <Button label={t('shopping.bought')} variant="Secondary" size="M" disabled={!shopping.length} onPress={bought} style={{ flex: 1 }} />
          </View>
          <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[8] }}>
            {said?.undo ? <><Text variant="Caption" color="fg/secondary">{said.text}</Text>
              <PressableDip accessibilityRole="button" hitSlop={8} onPress={said.undo}><Text variant="Caption Strong" color="fg/accent">{t('dish.undo')}</Text></PressableDip></> : null}
          </View>
        </View>
      </Sheet> : null}
      {asking ? <Sheet mid label={asking.title} onClose={() => setAsking(null)}>
        <View style={{ gap: space[8] }}>
          <Text variant="Title/S" style={{ textAlign: 'center', marginBottom: space[8] }}>{asking.title}</Text>
          {asking.does.map((d) => <Button key={d.label} label={d.label} variant="Secondary" destructive={d.away} size="M" onPress={() => { d.run(); setAsking(null); }} />)}
          <Button label={t('common.cancel')} variant="Secondary" size="M" onPress={() => setAsking(null)} />
        </View>
      </Sheet> : null}
      {drag ? <div style={{ position: 'fixed', left: drag.x, top: drag.y, transform: 'translate(-50%,-60%)', zIndex: 60, pointerEvents: 'none' }}><View style={[{ borderRadius: radius.full }, elevation['Elevation/2 Raised']]}><Chip label={drag.name} /></View></div> : null}
    </View>
  );
}
