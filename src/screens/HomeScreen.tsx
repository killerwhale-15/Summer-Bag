import { ScreenShell } from "../components/ScreenShell";
import bagImage from "../../imgs/가방.png";
import sunglassesImage from "../../imgs/선글라스.png";
import flipFlopImage from "../../imgs/슬리퍼.png";
import medicineImage from "../../imgs/약.png";
import decorationImage from "../../imgs/장식.png";
import carImage from "../../imgs/차.png";
import cardImage from "../../imgs/카드.png";
import newTripIcon from "../../imgs/Vector.png";
import savedTripsIcon from "../../imgs/VectorFolder.png";

type HomeScreenProps = {
  onNewTrip: () => void;
  onSavedTrips: () => void;
};

export function HomeScreen({ onNewTrip, onSavedTrips }: HomeScreenProps) {
  return (
    <ScreenShell
      title="Today's summer bag"
      description="오늘의 준비, 어떻게 시작할까요?"
      bodyClassName="home-screen__body"
    >
      <div className="home-visual" aria-hidden="true">
        <img
          className="home-visual__image home-visual__image--sunglasses"
          src={sunglassesImage}
          alt=""
          draggable={false}
        />
        <img
          className="home-visual__image home-visual__image--decoration"
          src={decorationImage}
          alt=""
          draggable={false}
        />
        <img
          className="home-visual__image home-visual__image--card"
          src={cardImage}
          alt=""
          draggable={false}
        />
        <img
          className="home-visual__image home-visual__image--bag"
          src={bagImage}
          alt=""
          draggable={false}
        />
        <img
          className="home-visual__image home-visual__image--flip-flop"
          src={flipFlopImage}
          alt=""
          draggable={false}
        />
        <img
          className="home-visual__image home-visual__image--medicine"
          src={medicineImage}
          alt=""
          draggable={false}
        />
        <img
          className="home-visual__image home-visual__image--car"
          src={carImage}
          alt=""
          draggable={false}
        />
      </div>
      <div className="home-actions">
        <button className="home-action" type="button" onClick={onNewTrip}>
          <img
            className="home-action__icon"
            src={newTripIcon}
            alt=""
            draggable={false}
          />
          <span>
            <strong>새로 추천 받기</strong>
            <small>새로운 여행을 계획하고 AI 맞춤 추천을 받아보세요</small>
          </span>
        </button>
        <button className="home-action" type="button" onClick={onSavedTrips}>
          <img
            className="home-action__icon"
            src={savedTripsIcon}
            alt=""
            draggable={false}
          />
          <span>
            <strong>기존 추천 내용 보기</strong>
            <small>이전에 저장한 여행 준비 목록을 확인해요</small>
          </span>
        </button>
      </div>
    </ScreenShell>
  );
}
