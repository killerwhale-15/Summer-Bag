import { apiFetch } from "./client";

type RegionsApiResponse = {
  count: number;
  regions: Array<{
    regionName: string;
  }>;
};

export async function getRegions(query?: string): Promise<string[]> {
  const search = new URLSearchParams();

  if (query?.trim()) {
    search.set("q", query.trim());
  }

  const queryString = search.toString();
  const response = await apiFetch(
    `/regions${queryString ? `?${queryString}` : ""}`,
    {},
    false,
  );
  const result = (await response.json()) as RegionsApiResponse;

  return result.regions.map((region) => region.regionName);
}
