import { lazy, Suspense, type ComponentType } from 'react';
import { loadSkia } from '../skia';
/** Skia's web build is a separate download: a part drawn with it shows `Wait` until it is here, and for good if it can't run. */
const on = (load: () => Promise<any>, name: string, Wait?: ComponentType<any>) => {
  const L = lazy(async () => { try { await loadSkia(); return { default: (await load())[name] }; } catch { return { default: (Wait ?? (() => null)) as any }; } });
  return (p: any) => <Suspense fallback={Wait ? <Wait {...p} /> : null}><L {...p} /></Suspense>;
};
import { SpringGauge } from 'app/src/components/timer/SpringGauge';
import { Still } from '../still';
const Moving = on(() => import('app/src/components/weather/MovingWeather'), 'MovingWeather', Still);
const Fall = on(() => import('app/src/components/weather/SkyFall'), 'SkyFall');
const Water = on(() => import('app/src/components/timer/WaterGauge'), 'WaterGauge', SpringGauge as any);
const Pool = on(() => import('app/src/components/community/ClubPool'), 'ClubPool');
export const loadClubPool = () => ({ ClubPool: Pool });
export const loadMovingWeather = () => ({ MovingWeather: Moving });
export const loadSkyFall = () => ({ SkyFall: Fall });
export const loadWaterGauge = () => ({ WaterGauge: Water });
const none = () => null;
export { none as loadSilkClouds, none as loadStormSky, none as loadWindSky, none as loadSensors, none as loadClipboard, none as loadSharing, none as loadViewShot, none as loadPhotoEditor, none as loadAdSlot, none as loadAds };
