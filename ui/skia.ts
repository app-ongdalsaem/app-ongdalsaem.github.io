import CanvasKitInit from 'canvaskit-wasm/bin/canvaskit';
let p: Promise<void> | undefined;
export const loadSkia = () => (p ??= (async () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) throw new Error('still');
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no webgl');
  (globalThis as any).CanvasKit = await (CanvasKitInit as any)({ locateFile: () => new URL('canvaskit.wasm', import.meta.url).href });
})());
