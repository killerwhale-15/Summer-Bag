import type { TripDates } from "../screens/DateScreen";
import {
  normalizePackingItemIconKey,
  normalizeWeatherIconKey,
  type PackingItemIconKey,
  type WeatherIconKey,
} from "../utils/iconKey";
import { apiFetch } from "./client";

const isMockApiEnabled = import.meta.env.VITE_USE_MOCK_API === "true";
const MOCK_TRIPS_KEY = "summer-bag-mock-trips";
const MOCK_API_DELAY_MS = 350;

export type ActivityType =
  | "SEA"
  | "CAMPING"
  | "HIKING"
  | "SIGHTSEEING"
  | "SHOPPING"
  | "FOOD_TOUR"
  | "DRIVING";

export type PackingCategory =
  | "SUN_PROTECTION"
  | "WATER"
  | "CLOTHING"
  | "TOILETRIES"
  | "HEALTH"
  | "ELECTRONICS"
  | "DOCUMENTS"
  | "ETC";

export type TripPreferences = TripDates & {
  region: string;
  activityTypes: ActivityType[];
};

export type Weather = {
  temperatureMin: number;
  temperatureMax: number;
  temperaturePerceived: number;
  precipitationProbability: number;
};

export type WeatherSummary = {
  summary: string;
  iconKey: WeatherIconKey;
};

export type PackingItem = {
  id: number;
  iconKey: PackingItemIconKey;
  title: string;
  description: string;
  checked: boolean;
  category: PackingCategory;
  sortOrder: number;
  searchKeyword?: string;
};

export type PurchaseLink = {
  itemId: number;
  itemName: string;
  searchKeyword: string;
  title: string;
  products: [
    { brandName: string; url: string; imageUrl: string },
    { brandName: string; url: string; imageUrl: string },
  ];
};

export type TripDetail = {
  tripId: string;
  destination: string;
  startDate: string;
  endDate: string;
  weather: Weather;
  activities: ActivityType[];
  weatherSummary: WeatherSummary;
  packingItems: PackingItem[];
};

export type TripSummary = {
  tripId: string;
  destination: string;
  startDate: string;
  endDate: string;
  weatherIconKey: WeatherIconKey;
  createdAt: string;
};

export type PurchaseList = {
  tripId: string;
  destination: string;
  weather: Weather;
  activities: ActivityType[];
  weatherSummary: WeatherSummary;
  items: PackingItem[];
};

type PackingItemApiResponse = {
  id: number | null;
  name: string;
  category: PackingCategory;
  iconKey?: string;
  reason: string;
  checked: boolean;
  sortOrder: number;
  searchKeyword?: string;
};

type WeatherApiResponse = Weather & {
  weatherIconKey?: string;
};

type TripApiResponse = {
  tripId: number | string;
  destination: string;
  startDate: string;
  endDate: string;
  weather: WeatherApiResponse;
  activities: ActivityType[];
  travelTip: string;
  weatherIconKey?: string;
  packingItems?: PackingItemApiResponse[];
};

type TripListApiResponse = {
  trips: Array<{
    tripId: number | string;
    destination: string;
    startDate: string;
    endDate: string;
    weatherIconKey?: string;
    createdAt: string;
  }>;
  totalCount: number;
};

type PurchaseLinkApiResponse = {
  itemId: number;
  itemName: string;
  searchKeyword: string;
  title: string;
  brand1Name: string;
  link1Url: string;
  link1Image: string;
  brand2Name: string;
  link2Url: string;
  link2Image: string;
};

type PurchaseListApiResponse = {
  tripId: number | string;
  destination: string;
  weather: WeatherApiResponse;
  activities: ActivityType[];
  travelTip: string;
  items: PackingItemApiResponse[];
};

const mockPackingItems: Array<
  Pick<PackingItem, "iconKey" | "title" | "description" | "category">
> = [
  {
    iconKey: "u1F455",
    title: "여벌 옷",
    description: "일정과 날씨 변화에 대비해 가볍게 챙겨요.",
    category: "CLOTHING",
  },
  {
    iconKey: "u1F9F4",
    title: "선크림",
    description: "여름철 강한 자외선으로부터 피부를 보호해요.",
    category: "TOILETRIES",
  },
  {
    iconKey: "u1F50B",
    title: "보조 배터리",
    description: "이동 중에도 휴대폰 배터리를 든든하게 유지해요.",
    category: "ELECTRONICS",
  },
  {
    iconKey: "u1FAAA",
    title: "신분증",
    description: "숙소 체크인과 이동에 필요할 수 있어요.",
    category: "DOCUMENTS",
  },
  {
    iconKey: "u1F48A",
    title: "상비약",
    description: "소화제와 진통제 등 평소 필요한 약을 챙겨요.",
    category: "HEALTH",
  },
];

function waitForMockApi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_API_DELAY_MS));
}

function readMockTrips(): TripDetail[] {
  try {
    const trips = JSON.parse(
      localStorage.getItem(MOCK_TRIPS_KEY) ?? "[]",
    ) as Array<
      Omit<TripDetail, "weatherSummary" | "packingItems"> & {
        weatherSummary: Omit<WeatherSummary, "iconKey"> & {
          iconKey?: string;
        };
        packingItems: Array<
          Omit<PackingItem, "iconKey"> & { iconKey?: string }
        >;
      }
    >;

    return trips.map((trip) => ({
      ...trip,
      weatherSummary: {
        ...trip.weatherSummary,
        iconKey: normalizeWeatherIconKey(trip.weatherSummary.iconKey),
      },
      packingItems: trip.packingItems.map((item) => ({
        ...item,
        iconKey: normalizePackingItemIconKey(item.iconKey),
      })),
    }));
  } catch {
    return [];
  }
}

function writeMockTrips(trips: TripDetail[]): void {
  localStorage.setItem(MOCK_TRIPS_KEY, JSON.stringify(trips));
}

function createMockTrip(
  preferences: TripPreferences & { startDate: string; endDate: string },
): TripDetail {
  return {
    tripId: `mock-${Date.now()}`,
    destination: preferences.region,
    startDate: preferences.startDate,
    endDate: preferences.endDate,
    weather: {
      temperatureMin: 23,
      temperatureMax: 31,
      temperaturePerceived: 33,
      precipitationProbability: 30,
    },
    activities: preferences.activityTypes,
    weatherSummary: {
      summary:
        "햇빛이 강하고 더운 날씨가 예상돼요. 자외선 차단 용품과 시원한 옷을 챙겨보세요.",
      iconKey: "u2600",
    },
    packingItems: mockPackingItems.map((item, index) => ({
      ...item,
      id: index + 1,
      checked: false,
      sortOrder: index + 1,
    })),
  };
}

function toPackingItem(item: PackingItemApiResponse): PackingItem {
  if (item.id === null) {
    throw new Error("저장되지 않은 준비물 응답을 받았어요.");
  }

  return {
    id: item.id,
    iconKey: normalizePackingItemIconKey(item.iconKey),
    title: item.name,
    description: item.reason,
    checked: item.checked,
    category: item.category,
    sortOrder: item.sortOrder,
    searchKeyword: item.searchKeyword,
  };
}

function toTripDetail(trip: TripApiResponse): TripDetail {
  return {
    tripId: String(trip.tripId),
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    weather: trip.weather,
    activities: trip.activities,
    weatherSummary: {
      summary: trip.travelTip,
      iconKey: normalizeWeatherIconKey(
        trip.weather.weatherIconKey ?? trip.weatherIconKey,
      ),
    },
    packingItems: [...(trip.packingItems ?? [])]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(toPackingItem),
  };
}

export async function submitTripPreferences(
  preferences: TripPreferences,
): Promise<TripDetail> {
  if (!preferences.startDate || !preferences.endDate) {
    throw new Error("여행 날짜를 모두 선택해 주세요.");
  }

  if (isMockApiEnabled) {
    await waitForMockApi();
    const trip = createMockTrip({
      ...preferences,
      startDate: preferences.startDate,
      endDate: preferences.endDate,
    });
    writeMockTrips([trip, ...readMockTrips()]);
    return trip;
  }

  const response = await apiFetch("/trips", {
    method: "POST",
    body: JSON.stringify({
      destination: preferences.region,
      startDate: preferences.startDate,
      endDate: preferences.endDate,
      activityTypes: preferences.activityTypes,
    }),
  });

  const result = (await response.json()) as TripApiResponse;

  if (
    !result.destination ||
    !result.startDate ||
    !result.endDate ||
    !result.weather ||
    !result.activities ||
    !result.travelTip
  ) {
    return getTrip(String(result.tripId));
  }

  if (
    !result.packingItems ||
    result.packingItems.some(
      (item) => item.id === null || item.iconKey === undefined,
    )
  ) {
    const packingItems = await getPackingItems(String(result.tripId));
    return {
      ...toTripDetail({ ...result, packingItems: [] }),
      packingItems,
    };
  }

  return toTripDetail(result);
}

export async function getTrip(tripId: string): Promise<TripDetail> {
  if (isMockApiEnabled) {
    await waitForMockApi();
    const trip = readMockTrips().find((item) => item.tripId === tripId);

    if (!trip) {
      throw new Error("저장된 여행을 찾지 못했어요.");
    }

    return trip;
  }

  const response = await apiFetch(`/trips/${encodeURIComponent(tripId)}`);
  return toTripDetail((await response.json()) as TripApiResponse);
}

export async function getTrips(
  page = 0,
  size = 10,
): Promise<{
  trips: TripSummary[];
  totalCount: number;
}> {
  if (isMockApiEnabled) {
    await waitForMockApi();
    const trips = readMockTrips();
    const start = page * size;

    return {
      totalCount: trips.length,
      trips: trips.slice(start, start + size).map((trip) => ({
        tripId: trip.tripId,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate,
        weatherIconKey: trip.weatherSummary.iconKey,
        createdAt: new Date(
          Number(trip.tripId.replace("mock-", "")),
        ).toISOString(),
      })),
    };
  }

  const search = new URLSearchParams({
    page: String(page),
    size: String(size),
  });
  const response = await apiFetch(`/trips?${search.toString()}`);
  const result = (await response.json()) as TripListApiResponse;

  return {
    totalCount: result.totalCount,
    trips: result.trips.map((trip) => ({
      ...trip,
      tripId: String(trip.tripId),
      weatherIconKey: normalizeWeatherIconKey(trip.weatherIconKey),
    })),
  };
}

export async function getPackingItems(tripId: string): Promise<PackingItem[]> {
  if (isMockApiEnabled) {
    return (await getTrip(tripId)).packingItems;
  }

  const response = await apiFetch(
    `/trips/${encodeURIComponent(tripId)}/packing-items`,
  );
  const result = (await response.json()) as {
    packingItems: PackingItemApiResponse[];
  };

  return [...result.packingItems]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(toPackingItem);
}

export async function updatePackingItemChecked(
  tripId: string,
  itemId: number,
  checked: boolean,
): Promise<{ id: number; checked: boolean }> {
  if (isMockApiEnabled) {
    await waitForMockApi();
    const trips = readMockTrips();
    const trip = trips.find((item) => item.tripId === tripId);
    const packingItem = trip?.packingItems.find((item) => item.id === itemId);

    if (!packingItem) {
      throw new Error("준비물을 찾지 못했어요.");
    }

    packingItem.checked = checked;
    writeMockTrips(trips);
    return { id: packingItem.id, checked: packingItem.checked };
  }

  const response = await apiFetch(
    `/trips/${encodeURIComponent(tripId)}/packing-items/${encodeURIComponent(itemId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ checked }),
    },
  );

  return (await response.json()) as { id: number; checked: boolean };
}

export async function getPurchaseList(tripId: string): Promise<PurchaseList> {
  if (isMockApiEnabled) {
    const trip = await getTrip(tripId);

    return {
      tripId: trip.tripId,
      destination: trip.destination,
      weather: trip.weather,
      activities: trip.activities,
      weatherSummary: trip.weatherSummary,
      items: trip.packingItems.filter((item) => !item.checked),
    };
  }

  const response = await apiFetch(
    `/trips/${encodeURIComponent(tripId)}/packing-items/purchase-list`,
  );
  const result = (await response.json()) as PurchaseListApiResponse;

  return {
    tripId: String(result.tripId),
    destination: result.destination,
    weather: result.weather,
    activities: result.activities,
    weatherSummary: {
      summary: result.travelTip,
      iconKey: normalizeWeatherIconKey(result.weather.weatherIconKey),
    },
    items: [...result.items]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(toPackingItem),
  };
}

export async function getPurchaseLinks(
  tripId: string,
  itemId: number,
): Promise<PurchaseLink> {
  if (isMockApiEnabled) {
    await waitForMockApi();
    const trip = readMockTrips().find((item) => item.tripId === tripId);
    const packingItem = trip?.packingItems.find((item) => item.id === itemId);

    if (!packingItem) {
      throw new Error("준비물을 찾지 못했어요.");
    }

    const keyword = encodeURIComponent(packingItem.title);

    return {
      itemId: packingItem.id,
      itemName: packingItem.title,
      searchKeyword: packingItem.title,
      title: packingItem.title,
      products: [
        {
          brandName: "SUMKIT 추천",
          url: `https://search.shopping.naver.com/search/all?query=${keyword}`,
          imageUrl: "",
        },
        {
          brandName: "인기 브랜드",
          url: `https://www.google.com/search?tbm=shop&q=${keyword}`,
          imageUrl: "",
        },
      ],
    };
  }

  const response = await apiFetch(
    `/trips/${encodeURIComponent(tripId)}/packing-items/${encodeURIComponent(itemId)}/purchase-links`,
  );
  const result = (await response.json()) as PurchaseLinkApiResponse;

  return {
    itemId: result.itemId,
    itemName: result.itemName,
    searchKeyword: result.searchKeyword,
    title: result.title,
    products: [
      {
        brandName: result.brand1Name,
        url: result.link1Url,
        imageUrl: result.link1Image,
      },
      {
        brandName: result.brand2Name,
        url: result.link2Url,
        imageUrl: result.link2Image,
      },
    ],
  };
}
