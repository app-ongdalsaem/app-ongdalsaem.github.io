import { Image } from './stubs/image';
import { WEATHER_3D } from 'app/src/theme/weatherIcons';
export const Still = ({ k, size }: any) => <Image source={(WEATHER_3D as any)[k]} style={{ width: size, height: size }} contentFit="contain" />;
