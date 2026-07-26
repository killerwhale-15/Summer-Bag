import { graniteEvent } from "@apps-in-toss/web-framework";
import { useEffect } from "react";
import type { ReactNode } from "react";

type ScreenShellProps = {
  title?: string;
  description?: string;
  onBack?: () => void;
  children: ReactNode;
  bottom?: ReactNode;
  compact?: boolean;
  bodyClassName?: string;
  progress?: number;
};

export function ScreenShell({
  title,
  description,
  onBack,
  children,
  bottom,
  compact = false,
  bodyClassName,
  progress,
}: ScreenShellProps) {
  useEffect(() => {
    if (onBack === undefined) {
      return;
    }

    return graniteEvent.addEventListener("backEvent", {
      onEvent: onBack,
      onError: (error) => {
        console.error("뒤로가기 이벤트 처리에 실패했습니다.", error);
      },
    });
  }, [onBack]);

  const bodyClasses = [
    "screen-shell__body",
    compact ? "screen-shell__body--compact" : "",
    bodyClassName ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <main className="screen-shell">
      {progress !== undefined && (
        <div className="step-progress" aria-label={`여행 정보 입력 ${Math.round(progress * 100)}% 완료`}>
          <span style={{ width: `${progress * 100}%` }} />
        </div>
      )}
      <div className={bodyClasses}>
        {(title || description) && (
          <header className="screen-heading">
            {title && <h1>{title}</h1>}
            {description && <p>{description}</p>}
          </header>
        )}
        {children}
      </div>
      {bottom && <footer className="screen-shell__bottom">{bottom}</footer>}
    </main>
  );
}
