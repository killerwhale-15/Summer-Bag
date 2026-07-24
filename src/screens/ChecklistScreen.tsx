import { Button } from "@toss/tds-mobile";
import type { PackingItem, WeatherSummary } from "../api/recommendations";
import { PackingItemRow } from "../components/PackingItemRow";
import { ScreenShell } from "../components/ScreenShell";
import { WeatherSummaryBanner } from "../components/WeatherSummaryBanner";

type ChecklistScreenProps = {
  items: PackingItem[];
  weatherSummary: WeatherSummary;
  onToggle: (id: number) => void | Promise<void>;
  errorMessage: string | null;
  onRetry?: () => void;
  onBack: () => void;
  onReady: () => void;
  onShopping: () => void;
};

export function ChecklistScreen({
  items,
  weatherSummary,
  onToggle,
  errorMessage,
  onRetry,
  onBack,
  onReady,
  onShopping,
}: ChecklistScreenProps) {
  const checkedCount = items.filter((item) => item.checked).length;
  return (
    <ScreenShell
      onBack={onBack}
      compact
      bodyClassName="weather-summary-screen"
      bottom={<div className="double-actions"><Button variant="weak" display="full" onClick={onShopping}>구매하기</Button><Button display="full" onClick={onReady}>준비 완료</Button></div>}
    >
      <WeatherSummaryBanner weather={weatherSummary} />
      <header className="screen-heading weather-summary-screen__heading">
        <h1>Summer 체크리스트</h1>
        <p>{`AI가 추천한 준비물이에요 · ${checkedCount}/${items.length} 준비 완료`}</p>
      </header>
      {errorMessage && (
        <div className="inline-error" role="alert">
          <p>{errorMessage}</p>
          {onRetry && (
            <Button size="small" variant="weak" onClick={onRetry}>
              다시 시도
            </Button>
          )}
        </div>
      )}
      <div className="packing-list">
        {items.map((item) => <PackingItemRow key={item.id} {...item} onToggle={() => void onToggle(item.id)} />)}
      </div>
    </ScreenShell>
  );
}
