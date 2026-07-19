import { loadFullScreenAd, showFullScreenAd } from "@apps-in-toss/web-framework";
import { Button } from "@toss/tds-mobile";
import { useEffect, useRef, useState } from "react";
import { ScreenShell } from "../components/ScreenShell";

type RecommendationScreenProps = { onBack: () => void; onComplete: () => void };

const INTERSTITIAL_AD_GROUP_ID =
  import.meta.env.VITE_INTERSTITIAL_AD_GROUP_ID ?? "ait-ad-test-interstitial-id";

export function RecommendationScreen({ onBack, onComplete }: RecommendationScreenProps) {
  const [isAdLoaded, setIsAdLoaded] = useState(false);
  const showAdUnregisterRef = useRef<(() => void) | null>(null);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    if (!loadFullScreenAd.isSupported()) {
      return;
    }

    const unregister = loadFullScreenAd({
      options: { adGroupId: INTERSTITIAL_AD_GROUP_ID },
      onEvent: (event) => {
        if (event.type === "loaded") {
          setIsAdLoaded(true);
        }
      },
      onError: (error) => {
        console.error("전면형 광고 로드 실패:", error);
      },
    });

    return () => {
      unregister();
      showAdUnregisterRef.current?.();
    };
  }, []);

  const completeOnce = () => {
    if (hasCompletedRef.current) {
      return;
    }

    hasCompletedRef.current = true;
    onComplete();
  };

  const handleComplete = () => {
    if (!isAdLoaded || !showFullScreenAd.isSupported()) {
      completeOnce();
      return;
    }

    setIsAdLoaded(false);
    showAdUnregisterRef.current = showFullScreenAd({
      options: { adGroupId: INTERSTITIAL_AD_GROUP_ID },
      onEvent: (event) => {
        if (event.type === "dismissed") {
          completeOnce();
        }

        if (event.type === "failedToShow") {
          console.error("전면형 광고 표시 실패");
          completeOnce();
        }
      },
      onError: (error) => {
        console.error("전면형 광고 표시 실패:", error);
        completeOnce();
      },
    });
  };

  return (
    <ScreenShell
      onBack={onBack}
      bottom={
      <div style={{display:"flex", flexDirection:"column", gap:12}}>
      <p style={{color:" #2272EB", textAlign:"center", width: "100%", fontSize: 17}}>짧은 광고만 보면 돼요</p>
      <Button display="full" size="xlarge" onClick={handleComplete}>광고보고 AI 추천 받기</Button>
      </div>}
    >
      <div className="center-message">
        <div className="sun-character" aria-hidden="true">🌞</div>
        <h1>오늘의 Summer Bag을<br />준비하고 있어요</h1>
        <p>AI가 오늘의 날씨와 여행 일정을 분석해<br />꼭 필요한 준비물을 추천하고 있어요</p>
      </div>
    </ScreenShell>
  );
}
