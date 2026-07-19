import type { PackingItem, WeatherSummary } from "../api/recommendations";
import { PackingItemRow } from "../components/PackingItemRow";
import { ScreenShell } from "../components/ScreenShell";
import { WeatherSummaryBanner } from "../components/WeatherSummaryBanner";

type SummaryScreenProps = {
  destination: string;
  items: PackingItem[];
  weatherSummary: WeatherSummary;
  onBack: () => void;
};

export function SummaryScreen({
  destination,
  items,
  weatherSummary,
  onBack,
}: SummaryScreenProps) {
  return (
    <ScreenShell onBack={onBack} compact>
      <WeatherSummaryBanner weather={weatherSummary} />
      <h1 className="section-title">{destination} Summer Bag</h1>
      <div className="packing-list packing-list--summary">
        {items.map((item) => (
          <PackingItemRow key={item.id} {...item} />
        ))}
      </div>
    </ScreenShell>
  );
}
