import {
  loadFullScreenAd,
  showFullScreenAd,
} from "@apps-in-toss/web-framework";
import { Button } from "@toss/tds-mobile";
import { useEffect, useRef, useState } from "react";
import { ScreenShell } from "../components/ScreenShell";

type RecommendationScreenProps = {
  onBack: () => void;
  onComplete: () => void;
  isReady: boolean;
  errorMessage: string | null;
  onRetry: () => void;
};

const INTERSTITIAL_AD_GROUP_ID =
  import.meta.env.VITE_INTERSTITIAL_AD_GROUP_ID ??
  "ait-ad-test-interstitial-id";
const AD_LOAD_TIMEOUT_MS = 5_000;
const AD_COMPLETION_TIMEOUT_MS = 8_000;

type AdStatus = "loading" | "ready" | "unavailable";

export function RecommendationScreen({
  onBack,
  onComplete,
  isReady,
  errorMessage,
  onRetry,
}: RecommendationScreenProps) {
  const [adStatus, setAdStatus] = useState<AdStatus>("loading");
  const showAdUnregisterRef = useRef<(() => void) | null>(null);
  const loadTimeoutRef = useRef<number | null>(null);
  const completionTimeoutRef = useRef<number | null>(null);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    if (!isReady) {
      setAdStatus("loading");
      return;
    }

    let unregister: (() => void) | undefined;

    try {
      if (!loadFullScreenAd.isSupported()) {
        setAdStatus("unavailable");
        return;
      }

      setAdStatus("loading");
      loadTimeoutRef.current = window.setTimeout(() => {
        console.error("전면형 광고 로드 이벤트를 받지 못해 광고 없이 진행합니다.");
        setAdStatus("unavailable");
      }, AD_LOAD_TIMEOUT_MS);

      unregister = loadFullScreenAd({
        options: { adGroupId: INTERSTITIAL_AD_GROUP_ID },
        onEvent: (event) => {
          if (event.type === "loaded") {
            if (loadTimeoutRef.current !== null) {
              window.clearTimeout(loadTimeoutRef.current);
              loadTimeoutRef.current = null;
            }
            setAdStatus("ready");
          }
        },
        onError: (error) => {
          console.error("전면형 광고 로드 실패:", error);
          if (loadTimeoutRef.current !== null) {
            window.clearTimeout(loadTimeoutRef.current);
            loadTimeoutRef.current = null;
          }
          setAdStatus("unavailable");
        },
      });
    } catch (error) {
      console.error("전면형 광고 초기화 실패:", error);
      setAdStatus("unavailable");
    }

    return () => {
      unregister?.();
      showAdUnregisterRef.current?.();
      if (loadTimeoutRef.current !== null) {
        window.clearTimeout(loadTimeoutRef.current);
      }
      if (completionTimeoutRef.current !== null) {
        window.clearTimeout(completionTimeoutRef.current);
      }
    };
  }, [isReady]);

  const completeOnce = () => {
    if (hasCompletedRef.current) {
      return;
    }

    hasCompletedRef.current = true;
    if (completionTimeoutRef.current !== null) {
      window.clearTimeout(completionTimeoutRef.current);
      completionTimeoutRef.current = null;
    }
    onComplete();
  };

  const handleComplete = () => {
    if (errorMessage !== null) {
      onRetry();
      return;
    }

    if (!isReady) {
      return;
    }

    if (adStatus === "loading") {
      return;
    }

    if (adStatus === "unavailable" || !showFullScreenAd.isSupported()) {
      completeOnce();
      return;
    }

    setAdStatus("loading");
    completionTimeoutRef.current = window.setTimeout(() => {
      console.error("전면형 광고 종료 이벤트를 받지 못해 화면을 이동합니다.");
      completeOnce();
    }, AD_COMPLETION_TIMEOUT_MS);

    try {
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
    } catch (error) {
      console.error("전면형 광고 호출 실패:", error);
      completeOnce();
    }
  };

  return (
    <ScreenShell
      onBack={onBack}
      bottom={
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p
            className={
              errorMessage ? "recommendation-error" : "recommendation-guide"
            }
          >
            {errorMessage ??
              (isReady
                ? "짧은 광고만 보면 돼요"
                : "여행 정보를 분석하고 있어요")}
          </p>
          <Button
            display="full"
            size="xlarge"
            disabled={
              errorMessage === null && (!isReady || adStatus === "loading")
            }
            onClick={handleComplete}
          >
            {errorMessage
              ? "다시 시도"
              : isReady
                ? adStatus === "ready"
                  ? "광고보고 AI 추천 받기"
                  : adStatus === "unavailable"
                    ? "AI 추천 결과 보기"
                    : "광고를 불러오고 있어요"
                : "AI 추천을 만들고 있어요"}
          </Button>
        </div>
      }
    >
      <div className="center-message">
        <div className="sun-character" aria-hidden="true">
          🌞
        </div>
        <h1>
          오늘의 Summer Bag을
          <br />
          준비하고 있어요
        </h1>
        <p>
          AI가 오늘의 날씨와 여행 일정을 분석해
          <br />꼭 필요한 준비물을 추천하고 있어요
        </p>
      </div>
    </ScreenShell>
  );
}
