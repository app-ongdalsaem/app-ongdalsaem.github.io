// Builds app-ui/ from the mobile app's own source: the same components, tokens, strings and Skia shaders, run in the browser
// by react-native-web, Reanimated and Skia's web build (CanvasKit). Only the phone-only parts are swapped (stubs/).
//   APP=../../app.ongdalsaem node build.mjs
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import path from 'node:path';
const HERE = import.meta.dirname, OUT = path.join(HERE, '../app-ui');
const APP = path.resolve(process.env.APP || path.join(HERE, '../../app.ongdalsaem'));
const req = createRequire(path.join(APP, 'package.json'));
const babel = req('@babel/core'), worklets = req.resolve('react-native-worklets/plugin');
const stub = (f) => path.join(HERE, 'stubs', f);
const SWAP = [
  [/services\/recommend$/, undefined], [/^\.\/foods$/, stub('services.ts')],   // the recommendation is the app's own; only its reading of posts is not used
  [/^react-native$/, stub('rn.tsx')],
  [/^expo-image$/, stub('image.tsx')], [/^expo-linear-gradient$/, stub('gradient.tsx')], [/^expo-blur$/, stub('blur.tsx')],
  [/^@react-native-masked-view\/masked-view$/, stub('masked.tsx')], [/^expo-router$/, stub('router.ts')],
  [/(^|\/)optionalNative$/, stub('native.tsx')], [/(^|\/)useHere$/, stub('here.ts')], [/(^|\/)feel$/, stub('none.cjs')],
  [/(^|\/)services\/[\w]+$/, stub('services.ts')], [/(^|\/)supabase$/, stub('services.ts')], [/(^|\/)ads\/Ads$/, stub('none.cjs')],
  [/^\.\/BottomSheet$|(^|\/)BottomSheet$|ReportSheet$/, stub('sheet.tsx')],
  [/^@react-native\/assets-registry|AssetRegistry$/, stub('none.cjs')],
  [/^expo-(?!image|linear|blur|router)|^@expo\/|^@sentry|^@supabase|^@react-native-async-storage/, stub('none.cjs')],
  [/^(react|react-dom|scheduler)(\/.*)?$/, null],
];
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const r = await build({
  entryPoints: { ui: path.join(HERE, 'entry.tsx') }, outdir: OUT, bundle: true, splitting: true, format: 'esm', minify: !process.env.DEV, metafile: true,
  jsx: 'automatic', platform: 'browser', target: 'es2022', mainFields: ['browser', 'module', 'main'], conditions: ['browser', 'import'],
  resolveExtensions: ['.web.tsx', '.web.ts', '.web.js', '.web.mjs', '.tsx', '.ts', '.jsx', '.mjs', '.js', '.json'],
  nodePaths: [path.join(HERE, 'node_modules'), path.join(APP, 'node_modules')], alias: { app: APP },
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.EXPO_OS': '"web"', __DEV__: 'false', global: 'globalThis', 'process.env.JEST_WORKER_ID': 'undefined', 'process.env': '{}' }, banner: { js: '' },
  loader: { '.webp': 'file', '.svg': 'file', '.png': 'file', '.jpg': 'file', '.ttf': 'file', '.js': 'jsx', '.m4a': 'empty' }, assetNames: 'a/[name]-[hash]', chunkNames: 'c-[hash]', publicPath: undefined, logLevel: 'error',
  external: ['fs', 'path'],
  plugins: [{ name: 'app', setup(b) {
    b.onResolve({ filter: /.*/ }, (a) => {
      if (a.path.includes('assets/flags/')) return { path: a.path, namespace: 'gone' };
      if (a.kind === 'entry-point' || a.importer.includes('/ui/node_modules/')) { if (!/^(react|react-dom|scheduler)(\/|$)/.test(a.path)) return; }
      for (const [re, to] of SWAP) if (re.test(a.path)) { if (to === undefined) return; if (to) return a.importer === to ? undefined : { path: to }; return { path: req.resolve(a.path) }; }
    });
    // Pictures the page never shows stay out.
    b.onResolve({ filter: /assets\/flags\// }, (a) => ({ path: a.path, namespace: 'gone' }));
    b.onLoad({ filter: /.*/, namespace: 'gone' }, () => ({ contents: 'module.exports = ""', loader: 'js' }));
    b.onLoad({ filter: /assets\/weather-d\/.*\.png$/ }, (a) => (/\/(clear|clear-night|rain|snow)\.png$/.test(a.path) ? undefined : { contents: 'module.exports = ""', loader: 'js' }));
    b.onLoad({ filter: /\.ttf$/ }, (a) => (a.path.includes('NTR-Ongdal') ? undefined : { contents: 'module.exports = ""', loader: 'js' }));   // the rest come from Google Fonts
    // Worklets: the app's own Babel step, on the app's own files.
    b.onLoad({ filter: /\.(tsx?)$/ }, (a) => {
      let src = readFileSync(a.path, 'utf8');
      // The app is light only; the page also has a night, drawn with the dark palette the app keeps in theme/colors.
      if (a.path === path.join(APP, 'src/theme/index.tsx')) { src = src.replace('ThemeProvider({ children }: { children: ReactNode })', "ThemeProvider({ children, scheme = 'light' }: { children: ReactNode; scheme?: Scheme })").replace("useMemo<Theme>(() => ({ scheme: 'light', palette: light, color: (t) => light[t] }), [])", "useMemo<Theme>(() => { const p: any = scheme === 'dark' ? night : light; return { scheme, palette: p, color: (t) => p[t] }; }, [scheme])") + "\nimport { dark as night } from './colors';\n"; if (!src.includes('scheme = ') || !src.includes('night : light')) throw new Error('theme changed'); }
      // The plan sheet's suggestions come from the page's sample posts.
      if (a.path === path.join(APP, 'src/components/profile/WeekPlan.tsx')) { const was = src; src = src.replace('sameGroup, recentPool, type PoolDish', 'sameGroup, type PoolDish').replace('tileWidth(useWindowDimensions().width)', 'tileWidth(Math.min(useWindowDimensions().width, 440))') + `\nimport { recentPool } from '${stub('services.ts')}';\n`; if (!was.includes('sameGroup, recentPool, type PoolDish') || !was.includes('tileWidth(useWindowDimensions().width)')) throw new Error('WeekPlan changed'); }
      const { code } = babel.transformSync(src, { filename: a.path, babelrc: false, configFile: false, parserOpts: { plugins: ['typescript', ...(a.path.endsWith('x') ? ['jsx'] : [])] }, plugins: [worklets], generatorOpts: { retainLines: false } });
      return { contents: code, loader: a.path.endsWith('x') ? 'tsx' : 'ts', resolveDir: path.dirname(a.path) };
    });
  } }],
});
for (const [f, o] of Object.entries(r.metafile.outputs)) if (o.bytes > 20000) console.log((o.bytes / 1024 | 0) + ' KB', path.relative(OUT, path.resolve(f)));
copyFileSync(path.join(APP, 'node_modules/canvaskit-wasm/bin/canvaskit.wasm'), path.join(OUT, 'canvaskit.wasm'));
