export const WEATHER_ICON_KEYS = [
  "u2600",
  "u26C5",
  "u2601",
  "u1F326",
  "u1F327",
  "u26C8",
  "u1F328",
  "u1F32B",
] as const;

export const PACKING_ITEM_ICON_KEYS = [
  "u1F9F4",
  "u1F576",
  "u1F452",
  "u1F9E2",
  "u2602",
  "u1FAAD",
  "u1FA71",
  "u1F459",
  "u1FA74",
  "u1F97D",
  "u1F6DF",
  "u1F3D6",
  "u1F964",
  "u1F455",
  "u1FA73",
  "u1F457",
  "u1F45F",
  "u1F461",
  "u1F9E6",
  "u1F9E5",
  "u1FAA5",
  "u1F9FC",
  "u1F484",
  "u1F9FB",
  "u1F48A",
  "u1FA79",
  "u1F321",
  "u1F637",
  "u1F99F",
  "u1F4F1",
  "u1F50B",
  "u1F50C",
  "u1F3A7",
  "u1F4F7",
  "u1F526",
  "u1FAAA",
  "u1F45B",
  "u1F4B3",
  "u1F4B5",
  "u1F511",
  "u1F3AB",
  "u2708",
  "u1F9F3",
  "u1F392",
  "u2614",
  "u26FA",
  "u1F3D5",
  "u1F36A",
  "u1F4D6",
  "u1F5FA",
  "u1F4E6",
] as const;

export type WeatherIconKey = (typeof WEATHER_ICON_KEYS)[number];
export type PackingItemIconKey = (typeof PACKING_ITEM_ICON_KEYS)[number];
export type IconKey = WeatherIconKey | PackingItemIconKey;

export const DEFAULT_WEATHER_ICON_KEY: WeatherIconKey = "u2601";
export const DEFAULT_PACKING_ITEM_ICON_KEY: PackingItemIconKey = "u1F4E6";

const weatherIconKeySet = new Set<string>(WEATHER_ICON_KEYS);
const packingItemIconKeySet = new Set<string>(PACKING_ITEM_ICON_KEYS);

export function isWeatherIconKey(value: unknown): value is WeatherIconKey {
  return typeof value === "string" && weatherIconKeySet.has(value);
}

export function isPackingItemIconKey(
  value: unknown,
): value is PackingItemIconKey {
  return typeof value === "string" && packingItemIconKeySet.has(value);
}

export function normalizeWeatherIconKey(value: unknown): WeatherIconKey {
  return isWeatherIconKey(value) ? value : DEFAULT_WEATHER_ICON_KEY;
}

export function normalizePackingItemIconKey(
  value: unknown,
): PackingItemIconKey {
  return isPackingItemIconKey(value)
    ? value
    : DEFAULT_PACKING_ITEM_ICON_KEY;
}

export function iconKeyToEmoji(iconKey: IconKey): string {
  const codePoint = Number.parseInt(iconKey.slice(1), 16);
  return `${String.fromCodePoint(codePoint)}\uFE0F`;
}
