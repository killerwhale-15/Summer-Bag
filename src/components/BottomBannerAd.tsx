import { TossAds } from "@apps-in-toss/web-framework";
import { useEffect, useRef, useState } from "react";

const BANNER_AD_GROUP_ID =
  import.meta.env.VITE_BANNER_AD_GROUP_ID ?? "ait-ad-test-banner-id";

let initializationPromise: Promise<boolean> | null = null;

function initializeTossAds() {
  if (initializationPromise !== null) {
    return initializationPromise;
  }

  initializationPromise = new Promise((resolve) => {
    if (!TossAds.initialize.isSupported()) {
      resolve(false);
      return;
    }

    TossAds.initialize({
      callbacks: {
        onInitialized: () => resolve(true),
        onInitializationFailed: (error) => {
          console.error("배너 광고 SDK 초기화에 실패했습니다.", error);
          resolve(false);
        },
      },
    });
  });

  return initializationPromise;
}

export function BottomBannerAd() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let isMounted = true;

    void initializeTossAds().then((initialized) => {
      if (isMounted) {
        setIsInitialized(initialized);
        if (!initialized) {
          setIsVisible(false);
        }
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (
      !isInitialized ||
      containerRef.current === null ||
      !TossAds.attachBanner.isSupported()
    ) {
      return;
    }

    const attachedBanner = TossAds.attachBanner(
      BANNER_AD_GROUP_ID,
      containerRef.current,
      {
        theme: "auto",
        tone: "blackAndWhite",
        variant: "expanded",
        callbacks: {
          onAdRendered: () => setIsVisible(true),
          onNoFill: () => setIsVisible(false),
          onAdFailedToRender: (payload) => {
            setIsVisible(false);
            console.error(
              "배너 광고 렌더링에 실패했습니다.",
              payload.error,
            );
          },
        },
      },
    );

    return () => {
      setIsVisible(false);
      attachedBanner.destroy();
    };
  }, [isInitialized]);

  return (
    <aside
      className={`bottom-banner-ad${isVisible ? " bottom-banner-ad--visible" : ""}`}
      aria-hidden={!isVisible}
    >
      <div ref={containerRef} className="bottom-banner-ad__slot" />
    </aside>
  );
}
