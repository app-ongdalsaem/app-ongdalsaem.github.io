// The app's fridge (components/profile/FridgeList) laid out for a page: its stores, ingredient matching, storage rules, chips,
// boxes, photo cards and shopping note, with mouse and touch dragging in place of the phone's gestures.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import kept from '@react-native-async-storage/async-storage';
import { addFridge, removeFridge, setFridgeZone, useFridge, type FridgeZone } from 'app/src/lib/fridge';
import { addShopping, removeShopping, restoreShopping, takeShopping, useShopping } from 'app/src/lib/shopping';
import { matchRecipes, storageZone } from 'app/src/lib/ingredientMatch';
import { PhotoCard } from 'app/src/components/community/Parts';
import { ShoppingNote } from 'app/src/components/profile/ShoppingNote';
import { Button } from 'app/src/components/Button';
import { Chip } from 'app/src/components/Chip';
import { Input } from 'app/src/components/Input';
import { PressableDip } from 'app/src/components/PressableDip';
import { RefreshButton } from 'app/src/components/RefreshButton';
import { Text } from 'app/src/components/Text';
import { elevation, radius, space, ThemeProvider, useTheme, TILE_GAP } from 'app/src/theme';
import { recipes } from './pool';

const AsyncStorage = (kept as any).default ?? kept;   // this visit's memory
const ZONES: FridgeZone[] = ['fridge', 'freezer', 'room'];
type Target = FridgeZone | 'shopping';
const ago = (days: number) => new Date(Date.now() - days * 86400_000).toISOString();
// What a visitor finds inside; kept for this visit only.
const START: [string, FridgeZone, number][] = [['Kimchi', 'fridge', 12], ['Tofu', 'fridge', 1], ['Eggs', 'fridge', 3], ['Green onion', 'fridge', 2], ['Butter', 'fridge', 6], ['Pork belly', 'freezer', 4], ['Shrimp', 'freezer', 9], ['Garlic', 'room', 5], ['Onion', 'room', 5], ['Potato', 'room', 2], ['Spaghetti', 'room', 3]];
AsyncStorage.setItem('ongdalsaem.fridge', JSON.stringify(START.map(([name, zone, d], i) => ({ id: `f${i}`, name, zone, addedAt: ago(d) }))));
AsyncStorage.setItem('ongdalsaem.shopping', JSON.stringify([['Tomatoes', '4'], ['Basil', '1 bunch'], ['Cheese', '100 g'], ['Milk', '1 L']].map(([name, amount], i) => ({ id: `s${i}`, name, amount, checked: false }))));

type Drag = { kind: 'fridge' | 'shopping'; id: string; name: string; from: Target; x: number; y: number };
const zoneAt = (x: number, y: number) => ((document.elementFromPoint(x, y)?.closest('[data-zone]') as HTMLElement | null)?.dataset.zone ?? null) as Target | null;

export function Fridge({ width }: { width: number }) {
  const { t } = useTranslation(), { color } = useTheme();
  const items = useFridge(), shopping = useShopping();
  const [zone, setZone] = useState<FridgeZone>('fridge'), [name, setName] = useState(''), [asking, setAsking] = useState<string | null>(null);
  const [page, setPage] = useState(0), [said, setSaid] = useState<{ text: string; undo?: () => void } | null>(null);
  const wide = width >= 900, small = width < 620, cols = width >= 1080 ? 4 : 3, shown = wide ? cols : 5;

  const ranked = useMemo(() => matchRecipes(items.map((i) => i.name), recipes), [items]);
  const names = items.map((i) => i.name).sort().join('|');
  useEffect(() => { setPage(0); }, [names]);
  const pages = Math.max(1, Math.ceil(ranked.length / shown)), at = page % pages, matches = ranked.slice(at * shown, at * shown + shown);

  const add = () => { addFridge(name, zone); setName(''); };
  // The app asks once before it removes; here the chip itself asks.
  useEffect(() => { if (!asking) return; const id = setTimeout(() => setAsking(null), 3000); return () => clearTimeout(id); }, [asking]);

  // Drag a chip to another box: at once with a mouse, after a short hold with a finger (as in the app).
  const [drag, setDrag] = useState<Drag | null>(null), [over, setOver] = useState<Target | null>(null), dragged = useRef(0);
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
      if (d.kind === 'fridge') { if (to === 'shopping') { removeFridge(d.id); addShopping([{ name: d.name }]); } else setFridgeZone(d.id, to); }
      else if (to !== 'shopping') { removeShopping(d.id); addFridge(d.name, to); }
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
  const buy = (m: (typeof matches)[number]) => { if (!m.missing.length) return; addShopping(m.missing.map((n) => ({ name: n }))); setSaid({ text: t('shopping.added', { n: m.missing.length }) }); };

  const box = (z: Target, children: ReactNode, style?: any) => {
    const lit = !!drag && over === z && z !== drag.from;
    return <div key={z} data-zone={z} style={{ flex: wide ? 1 : undefined, minWidth: 0, borderRadius: radius.input, padding: space[16], minHeight: wide ? 168 : 96, transition: 'background .2s,box-shadow .2s', background: color(lit || z === zone ? 'bg/accent-subtle' : 'bg/subtle'), boxShadow: `inset 0 0 0 ${lit ? 2 : 1}px ${color(lit ? 'fg/accent' : 'border/default')}`, ...style }}>{children}</div>;
  };
  const noteW = wide ? 300 : width, room = width - (wide ? noteW + space[32] : 0);
  const cardW = wide ? Math.floor((room - TILE_GAP * (cols - 1)) / cols) : small ? 230 : 250, cardH = Math.round(cardW * 1.45);

  const cards = matches.map((m) => (
    <PhotoCard key={m.food.id} photo={m.food.photo!} width={cardW} height={cardH} label={m.missing.length ? `${m.food.name}, ${t('dish.addToShopping')}` : m.food.name} onPress={() => buy(m)} style={{ padding: space[16], justifyContent: 'flex-end' }}>
      <View style={{ gap: space[4] }}>
        <Text variant="Title/S" color="fg/on-photo" numberOfLines={2}>{m.food.name}</Text>
        <Text variant="Caption Strong" color="fg/on-photo">{t('fridge.haveCount', { have: m.have, total: m.total })}</Text>
        <Text variant="Caption" color="fg/on-photo-secondary" numberOfLines={1}>{m.missing.length ? t('fridge.needs', { items: m.missing.slice(0, 2).join(', ') }) : ' '}</Text>
      </View>
    </PhotoCard>));

  return (
    <View style={{ gap: space[12] }}>
      <View style={{ flexDirection: small ? 'column' : 'row', gap: space[8] }}>
        <View style={{ flexDirection: 'row', gap: space[4], width: small ? undefined : wide ? 400 : 330 }}>
          {ZONES.map((z) => { const on = z === zone; return (
            <PressableDip key={z} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setZone(z)}
              style={[{ flex: 1, height: 56, flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center', borderRadius: radius.input, paddingHorizontal: space[8] }, on ? { backgroundColor: color('bg/inverse') } : { backgroundColor: color('bg/subtle'), borderWidth: 1, borderColor: color('border/default') }]}>
              <Text variant="Button/M" color={on ? 'fg/inverse' : 'fg/default'} numberOfLines={1}>{label(z)}</Text>
              <Text variant="Button/M" color={on ? 'fg/inverse' : 'fg/default'}>{String(items.filter((i) => i.zone === z).length)}</Text>
            </PressableDip>); })}
        </View>
        <View style={{ flexDirection: 'row', gap: space[8], flex: small ? undefined : 1 }}>
          <View style={{ flex: 1 }}><Input height={56} value={name} onChangeText={setName} placeholder={t('fridge.placeholder')} onSubmitEditing={add} /></View>
          <Button label={t('fridge.add')} size="M" onPress={add} disabled={!name.trim()} style={{ height: 56, borderRadius: radius.input }} />
        </View>
      </View>

      <div style={{ display: 'flex', flexDirection: wide ? 'row' : 'column', gap: space[12] }}>
        {ZONES.map((z) => box(z, <>
          <Text variant="Caption Strong" color="fg/secondary">{t(`fridge.${z}Zone`)}</Text>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: space[8], marginTop: space[10] }}>
            {items.filter((i) => i.zone === z).map((it) => (
              <div key={it.id} className="chip" onPointerDown={grab({ kind: 'fridge', id: it.id, name: it.name, from: z })} style={{ opacity: drag?.id === it.id ? 0.3 : 1 }}>
                <Chip label={asking === it.id ? t('fridge.removeAsk', { name: it.name }) : it.name} borderColor={asking === it.id ? 'fg/default' : Date.now() - Date.parse(it.addedAt) > 7 * 86400_000 ? 'fg/accent' : undefined}
                  accessibilityLabel={t('fridge.remove', { name: it.name })} onPress={tapped(() => (asking === it.id ? removeFridge(it.id) : setAsking(it.id)))} />
              </div>))}
            {items.some((i) => i.zone === z) ? null : <Text variant="Body/S" color="fg/muted">{t('fridge.empty')}</Text>}
          </div></>))}
      </div>

      <div style={{ display: 'flex', flexDirection: wide ? 'row' : 'column-reverse', gap: space[32], marginTop: space[24] }}>
        <div data-zone="shopping" style={{ width: noteW, maxWidth: 420 }}>
          <ThemeProvider>{/* white paper, day and night */}
            <div className="paper" style={{ borderRadius: radius.xl, boxShadow: drag && over === 'shopping' && drag.from !== 'shopping' ? `0 0 0 2px ${color('fg/accent')}` : undefined }}>
              <ShoppingNote items={shopping} onItemPress={(it) => removeShopping(it.id)} itemHint={t('shopping.boughtHint')} />
            </div>
          </ThemeProvider>
          <div style={{ marginTop: space[20] }}><Button label={t('shopping.bought')} variant="Secondary" size="M" disabled={!shopping.length} onPress={bought} /></div>
          <View accessibilityLiveRegion="polite" style={{ marginTop: space[10], minHeight: 20, flexDirection: 'row', flexWrap: 'wrap', gap: space[8] }}>
            {said ? <Text variant="Caption" color="fg/secondary">{said.text}</Text> : null}
            {said?.undo ? <PressableDip accessibilityRole="button" hitSlop={8} onPress={said.undo}><Text variant="Caption Strong" color="fg/accent">{t('dish.undo')}</Text></PressableDip> : null}
          </View>
        </div>
        <div style={{ width: room, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[8], marginBottom: space[12], minHeight: 32 }}>
            <View style={{ flex: 1 }}><Text variant="Title/M">{t('fridge.canCook')}</Text></View>
            {ranked.length > shown ? <RefreshButton label={t('fridge.refreshCook')} onPress={() => setPage(at + 1)} bare /> : null}
          </View>
          {!matches.length ? <Text variant="Body/S" color="fg/muted">{t('fridge.canCookEmpty')}</Text>
            : wide ? <View style={{ flexDirection: 'row', gap: TILE_GAP }}>{cards}</View>
            : <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: TILE_GAP }}>{cards}</ScrollView>}
        </div>
      </div>
      {drag ? <div style={{ position: 'fixed', left: drag.x, top: drag.y, transform: 'translate(-50%,-60%)', zIndex: 60, pointerEvents: 'none' }}><View style={[{ borderRadius: radius.full }, elevation['Elevation/2 Raised']]}><Chip label={drag.name} /></View></div> : null}
    </View>
  );
}
