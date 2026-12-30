import { useEffect, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { View } from 'react-native';
import { Button } from 'app/src/components/Button';
import { Text } from 'app/src/components/Text';
import { space, ThemeProvider, useTheme } from 'app/src/theme';
import { darkNow } from './stubs/here';

/** The app's bottom sheet, or its alert (`mid`), as the browser's own dialog: Escape, the backdrop or pulling the grabber down closes it. */
export function Sheet({ onClose, label, mid, children }: { onClose: () => void; label: string; mid?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null), { color } = useTheme();
  useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  const leave = () => {
    const d = ref.current!; if (d.classList.contains('out')) return;
    d.classList.add('out'); setTimeout(onClose, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
  };
  const pull = (e: React.PointerEvent<HTMLDivElement>) => {
    const y0 = e.clientY, d = ref.current!, el = e.currentTarget; el.setPointerCapture(e.pointerId);
    el.onpointermove = (m) => { d.style.translate = `0 ${Math.max(0, m.clientY - y0)}px`; };
    el.onpointerup = el.onpointercancel = (m) => { el.onpointermove = el.onpointerup = el.onpointercancel = null; if (m.type === 'pointerup' && m.clientY - y0 > 80) leave(); else d.style.translate = ''; };
  };
  return (
    <dialog ref={ref} className={mid ? 'sheet mid' : 'sheet'} aria-label={label} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); leave(); }} onClick={(e) => { if (e.target === ref.current) leave(); }} style={{ background: color('bg/subtle') }}>
      <div className="in">{mid ? null : <div className="grab" onPointerDown={pull}><i style={{ background: color('border/default') }} /></div>}{children}</div>
    </dialog>);
}

/** React Native's Alert, as the page's own small dialog. */
export function ask(title: string, buttons: { text?: string; style?: string; onPress?: () => void }[] = []) {
  const el = document.body.appendChild(document.createElement('div')), root = createRoot(el), gone = () => { root.unmount(); el.remove(); };
  root.render(<ThemeProvider {...({ scheme: darkNow() ? 'dark' : 'light' } as any)}><Sheet mid label={title} onClose={gone}>
    <View style={{ gap: space[8] }}>
      <Text variant="Title/S" style={{ textAlign: 'center', marginBottom: space[8] }}>{title}</Text>
      {buttons.map((b) => <Button key={b.text} label={b.text ?? ''} variant="Secondary" destructive={b.style === 'destructive'} size="M" onPress={() => { gone(); b.onPress?.(); }} />)}
    </View></Sheet></ThemeProvider>);
}
