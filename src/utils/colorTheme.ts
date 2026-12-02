import { GiftThemePalette, PhotoTrait, RelationType } from '../types/gift';

const EDITORIAL_PALETTES = {
  sunset: {
    accent: '#E06D53',
    accentDeep: '#B84A32',
    tint: '#FDF2EE',
    moodLabel: '落日珊瑚',
    swatches: ['#E06D53', '#F2C1A8', '#4A3728'] as [string, string, string],
  },
  amber: {
    accent: '#C27D38',
    accentDeep: '#945B20',
    tint: '#FBF3E6',
    moodLabel: '暖阳琥珀',
    swatches: ['#C27D38', '#E9CFA9', '#5A4028'] as [string, string, string],
  },
  pine: {
    accent: '#2C5E4F',
    accentDeep: '#1E4438',
    tint: '#EDF4F1',
    moodLabel: '林间松影',
    swatches: ['#2C5E4F', '#88AC9E', '#3E362E'] as [string, string, string],
  },
  harbor: {
    accent: '#3B6785',
    accentDeep: '#284B63',
    tint: '#EDF3F7',
    moodLabel: '暮海微光',
    swatches: ['#3B6785', '#9AB7CA', '#3B424D'] as [string, string, string],
  },
  rose: {
    accent: '#B85A6F',
    accentDeep: '#8F3F52',
    tint: '#FAF0F2',
    moodLabel: '晚霞玫瑰',
    swatches: ['#B85A6F', '#E6B7C1', '#4D333C'] as [string, string, string],
  },
  slate: {
    accent: '#635B54',
    accentDeep: '#423C37',
    tint: '#F4F1EC',
    moodLabel: '银盐胶片',
    swatches: ['#635B54', '#B4ACA4', '#2F2B27'] as [string, string, string],
  },
};

export function getDefaultPaletteForRelation(
  relation: RelationType
): GiftThemePalette {
  const key =
    relation === 'lover' ? 'sunset' : relation === 'friend' ? 'pine' : 'amber';
  return {
    ...EDITORIAL_PALETTES[key],
    source: 'story',
  };
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s, l];
}

function toHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function sampleSinglePhoto(
  dataUrl: string
): Promise<{
  hue: number;
  isDark: boolean;
  isWarm: boolean;
  isMonochrome: boolean;
  hex: string;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const size = 20;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      const pixels = ctx.getImageData(0, 0, size, size).data;

      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let sumL = 0;
      let allR = 0;
      let allG = 0;
      let allB = 0;
      let weightTotal = 0;
      let totalSamples = 0;

      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        const [, s, l] = rgbToHsl(r, g, b);
        sumL += l;
        allR += r;
        allG += g;
        allB += b;
        totalSamples += 1;

        if (l > 0.14 && l < 0.88 && s > 0.12) {
          const w = s + 0.25;
          sumR += r * w;
          sumG += g * w;
          sumB += b * w;
          weightTotal += w;
        }
      }

      const avgL = sumL / Math.max(1, totalSamples);
      const isMonochrome = weightTotal === 0;
      const rAvg = isMonochrome ? allR / Math.max(1, totalSamples) : sumR / weightTotal;
      const gAvg = isMonochrome ? allG / Math.max(1, totalSamples) : sumG / weightTotal;
      const bAvg = isMonochrome ? allB / Math.max(1, totalSamples) : sumB / weightTotal;
      const [hue] = rgbToHsl(rAvg, gAvg, bAvg);

      resolve({
        hue,
        isDark: avgL < 0.42,
        isWarm: !isMonochrome && (hue < 65 || hue >= 300),
        isMonochrome,
        hex: toHex(rAvg, gAvg, bAvg),
      });
    };
    img.onerror = () => reject(new Error('Image load error'));
    img.src = dataUrl;
  });
}

function mapHueToEditorialPalette(hue: number, isMonochrome: boolean) {
  if (isMonochrome) return EDITORIAL_PALETTES.slate;
  if (hue >= 305 || hue < 18) return EDITORIAL_PALETTES.rose;
  if (hue >= 18 && hue < 42) return EDITORIAL_PALETTES.sunset;
  if (hue >= 42 && hue < 75) return EDITORIAL_PALETTES.amber;
  if (hue >= 75 && hue < 175) return EDITORIAL_PALETTES.pine;
  return EDITORIAL_PALETTES.harbor;
}

export async function extractThemeFromPhotoDataUrls(
  photos: string[],
  relation: RelationType
): Promise<{ palette: GiftThemePalette; photoTraits: PhotoTrait[] }> {
  if (!photos || photos.length === 0) {
    return {
      palette: getDefaultPaletteForRelation(relation),
      photoTraits: [],
    };
  }

  const traits: PhotoTrait[] = [];
  let firstHue = 28;
  let firstMono = false;
  let firstHex = '#E06D53';
  let foundAny = false;

  for (let i = 0; i < photos.length; i++) {
    try {
      const sample = await sampleSinglePhoto(photos[i]);
      traits.push({ isDark: sample.isDark, isWarm: sample.isWarm });
      if (!foundAny) {
        firstHue = sample.hue;
        firstMono = sample.isMonochrome;
        firstHex = sample.hex;
        foundAny = true;
      }
    } catch {
      traits.push({ isDark: false, isWarm: true });
    }
  }

  if (!foundAny) {
    return {
      palette: getDefaultPaletteForRelation(relation),
      photoTraits: traits,
    };
  }

  const mapped = mapHueToEditorialPalette(firstHue, firstMono);
  return {
    palette: {
      accent: mapped.accent,
      accentDeep: mapped.accentDeep,
      tint: mapped.tint,
      moodLabel: mapped.moodLabel,
      swatches: [mapped.accent, firstHex, mapped.swatches[2]],
      source: 'photo',
    },
    photoTraits: traits,
  };
}
