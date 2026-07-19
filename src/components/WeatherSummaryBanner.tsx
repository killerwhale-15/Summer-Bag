import type { WeatherSummary } from "../api/recommendations";
import { iconKeyToEmoji } from "../utils/iconKey";

type WeatherSummaryBannerProps = {
  weather: WeatherSummary;
};

export function WeatherSummaryBanner({ weather }: WeatherSummaryBannerProps) {
  return (
    <section className="weather-summary-banner" aria-labelledby="weather-summary-title">
      <div>
        <h2 id="weather-summary-title">오늘의 날씨</h2>
        <p>{weather.summary}</p>
      </div>
      <span className="weather-summary-banner__fallback-icon" aria-hidden="true">
        {iconKeyToEmoji(weather.iconKey)}
      </span>
    </section>
  );
}
