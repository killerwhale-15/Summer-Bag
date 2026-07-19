import { Button } from "@toss/tds-mobile";
import { ScreenShell } from "../components/ScreenShell";

type ReadyScreenProps = { onBack: () => void; onHome: () => void };

export function ReadyScreen({ onBack, onHome }: ReadyScreenProps) {
  return (
    <ScreenShell onBack={onBack} bottom={<Button display="full" size="xlarge" onClick={onHome}>홈화면으로 돌아가기</Button>}>
      <div className="center-message center-message--ready">
        <div className="ready-visual" aria-hidden="true"><span>🎉</span><img src={`${import.meta.env.BASE_URL}sumkit-logo.svg`} alt="" /></div>
        <h1>준비 완료</h1><p>즐거운 여행되세요~!</p>
      </div>
    </ScreenShell>
  );
}
