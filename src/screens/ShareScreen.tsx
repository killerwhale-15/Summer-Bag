import { Button } from "@toss/tds-mobile";
import { ScreenShell } from "../components/ScreenShell";

type ShareScreenProps = { onBack: () => void; onHome: () => void };

export function ShareScreen({ onBack, onHome }: ShareScreenProps) {
  return (
    <ScreenShell title="친구들과 공유하기" description="내 Summer Bag을 공유해보세요!" onBack={onBack} bottom={<Button display="full" size="xlarge" onClick={onHome}>홈으로 돌아가기</Button>}>
      <div className="friends-bags" aria-label="함께 준비하는 친구">
        {["나", "민지", "준호", "초대"].map((name, index) => <div key={name}><span className={index === 3 ? "friend-bag friend-bag--empty" : "friend-bag"}>👜</span><small>{name}</small></div>)}
      </div>
      <button className="share-link" type="button"><span>🔗</span><span><strong>카카오톡으로 공유하기</strong><small>새로운 여행을 계획하고 AI 맞춤 추천을 받아보세요</small></span></button>
    </ScreenShell>
  );
}
