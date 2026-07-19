import { useEffect, useMemo, useState } from "react";
import { getRegions } from "../api/regions";
import { ScreenShell } from "../components/ScreenShell";
import { supportedRegions } from "../data/supportedRegions";

type RegionScreenProps = {
  region: string;
  onRegionChange: (region: string) => void;
  onBack: () => void;
  onNext: () => void;
};

export function RegionScreen({ region, onRegionChange, onBack, onNext }: RegionScreenProps) {
  const [query, setQuery] = useState(region);
  const [availableRegions, setAvailableRegions] = useState(supportedRegions);
  const normalizedQuery = query.trim().toLocaleLowerCase("ko-KR");

  useEffect(() => {
    let isMounted = true;

    void getRegions()
      .then((regionNames) => {
        if (!isMounted) return;

        setAvailableRegions(
          regionNames.map((name) => ({
            name,
            group:
              supportedRegions.find((region) => region.name === name)?.group ??
              "국내",
          })),
        );
      })
      .catch(() => {
        // Mock 로그인 중이거나 백엔드에 연결할 수 없으면 로컬 목록을 유지합니다.
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const matchedRegions = useMemo(() => {
    if (!normalizedQuery) return [];

    return availableRegions
      .filter(({ name }) => name.toLocaleLowerCase("ko-KR").includes(normalizedQuery))
      .slice(0, 12);
  }, [availableRegions, normalizedQuery]);

  const selectRegion = (name: string) => {
    setQuery(name);
    onRegionChange(name);
    onNext();
  };

  return (
    <ScreenShell
      title="여행 지역을 선택해주세요"
      description="어디로 떠나시나요?"
      onBack={onBack}
      progress={0.18}
      bodyClassName="trip-setup-screen"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const exactMatch = availableRegions.find(
            ({ name }) => name.toLocaleLowerCase("ko-KR") === normalizedQuery,
          );

          if (exactMatch) {
            selectRegion(exactMatch.name);
          } else if (matchedRegions.length === 1) {
            selectRegion(matchedRegions[0].name);
          }
        }}
      >
        <label className="search-field">
          <span className="search-field__icon" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (region) onRegionChange("");
            }}
            placeholder="여행지 검색"
            aria-label="여행지 검색"
            autoComplete="off"
            aria-controls="region-search-results"
          />
        </label>
        {normalizedQuery && (
          <div className="suggestion-list" id="region-search-results" role="listbox">
            {matchedRegions.map(({ name, group }) => (
              <button
                key={name}
                type="button"
                role="option"
                aria-selected={region === name}
                onClick={() => selectRegion(name)}
              >
                <span className="suggestion-list__copy">
                  <strong>{name}</strong>
                  <small>{group}</small>
                </span>
                <span aria-hidden="true">›</span>
              </button>
            ))}
            {matchedRegions.length === 0 && (
              <p className="suggestion-list__empty" role="status">
                지원하는 여행지를 찾지 못했어요.
              </p>
            )}
          </div>
        )}
      </form>
    </ScreenShell>
  );
}
