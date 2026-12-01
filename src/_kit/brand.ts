// Brand info per look. In this package every look uses the brand from src/theme.ts.
import { BRAND } from '../theme';

export type Kanal = 'orijinal' | 'kisisel' | 'pb' | 'kb' | 'urun' | 'glass';
export const KANALLAR: Kanal[] = ['kisisel'];

export type BrandInfo = typeof BRAND;

export const KANAL_BRAND: Record<Kanal, BrandInfo> = {
  orijinal: BRAND, kisisel: BRAND, pb: BRAND, kb: BRAND, urun: { ...BRAND }, glass: BRAND,
};
