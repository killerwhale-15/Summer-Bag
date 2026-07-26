import { useState } from "react";
import "./App.css";
import {
  getTrip,
  submitTripPreferences,
  updatePackingItemChecked,
  type ActivityType,
  type PackingItem,
  type WeatherSummary,
} from "./api/recommendations";
import { BottomBannerAd } from "./components/BottomBannerAd";
import { ChecklistScreen } from "./screens/ChecklistScreen";
import { DateScreen, type TripDates } from "./screens/DateScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { ReadyScreen } from "./screens/ReadyScreen";
import { RecommendationScreen } from "./screens/RecommendationScreen";
import { RegionScreen } from "./screens/RegionScreen";
import { SavedTripsScreen } from "./screens/SavedTripsScreen";
import { ShoppingBottomSheet } from "./screens/ShoppingScreen";
import { StartScreen } from "./screens/StartScreen";
import { TossLogin } from "./screens/TossLogin";
import { TripTypeScreen } from "./screens/TripTypeScreen";
import type { ScreenName } from "./types/navigation";

const initialPackingItems: PackingItem[] = [];

const initialWeatherSummary: WeatherSummary = {
  summary:
    "자외선이 강하고 피부 타기 좋은 날씨예요\n가볍고 시원한 아이템을 챙겨보세요",
  iconKey: "u2601",
};

function App() {
  const [screen, setScreen] = useState<ScreenName>("start");
  const [region, setRegion] = useState("");
  const [tripTypes, setTripTypes] = useState<ActivityType[]>([]);
  const [tripDates, setTripDates] = useState<TripDates>({
    startDate: null,
    endDate: null,
    isDayTrip: false,
  });
  const [packingItems, setPackingItems] = useState(initialPackingItems);
  const [tripId, setTripId] = useState<string | null>(null);
  const [weatherSummary, setWeatherSummary] = useState(initialWeatherSummary);
  const [isShoppingOpen, setIsShoppingOpen] = useState(false);
  const [checklistBackTarget, setChecklistBackTarget] = useState<
    "home" | "savedTrips"
  >("home");
  const [recommendationStatus, setRecommendationStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [recommendationError, setRecommendationError] = useState<string | null>(
    null,
  );
  const [packingError, setPackingError] = useState<{
    itemId: number;
    message: string;
  } | null>(null);

  const togglePackingItem = async (id: number) => {
    const currentItem = packingItems.find((item) => item.id === id);

    if (!currentItem || tripId === null) {
      return;
    }

    const nextChecked = !currentItem.checked;
    setPackingError(null);

    setPackingItems((items) =>
      items.map((item) =>
        item.id === id ? { ...item, checked: nextChecked } : item,
      ),
    );

    try {
      const updatedItem = await updatePackingItemChecked(
        tripId,
        id,
        nextChecked,
      );
      setPackingItems((items) =>
        items.map((item) =>
          item.id === updatedItem.id
            ? { ...item, checked: updatedItem.checked }
            : item,
        ),
      );
    } catch (error) {
      setPackingItems((items) =>
        items.map((item) =>
          item.id === id ? { ...item, checked: currentItem.checked } : item,
        ),
      );
      setPackingError({
        itemId: id,
        message: "준비 상태를 저장하지 못했어요. 다시 시도해 주세요.",
      });
      console.error(error);
    }
  };

  const createRecommendation = async (selectedTripTypes: ActivityType[]) => {
    setTripTypes(selectedTripTypes);
    setRecommendationStatus("loading");
    setRecommendationError(null);
    setScreen("recommendation");

    try {
      const trip = await submitTripPreferences({
        ...tripDates,
        region,
        activityTypes: selectedTripTypes,
      });

      setTripId(trip.tripId);
      setWeatherSummary(trip.weatherSummary);
      setPackingItems(trip.packingItems);
      setChecklistBackTarget("home");
      setRecommendationStatus("ready");
    } catch (error) {
      setRecommendationError(
        error instanceof Error
          ? error.message
          : "추천을 만들지 못했어요. 다시 시도해 주세요.",
      );
      setRecommendationStatus("error");
    }
  };

  const openChecklist = () => {
    setScreen("checklist");
  };

  const openSavedTrip = async (selectedTripId: string) => {
    const trip = await getTrip(selectedTripId);
    setTripId(trip.tripId);
    setWeatherSummary(trip.weatherSummary);
    setPackingItems(trip.packingItems);
    setPackingError(null);
    setChecklistBackTarget("savedTrips");
    setScreen("checklist");
  };

  const screenContent = (() => {
    if (screen === "start") {
      return <StartScreen onFinished={() => setScreen("login")} />;
    }

    if (screen === "login") {
      return <TossLogin onLogin={() => setScreen("home")} />;
    }

    if (screen === "home") {
      return (
        <HomeScreen
          onNewTrip={() => setScreen("region")}
          onSavedTrips={() => setScreen("savedTrips")}
        />
      );
    }

    if (screen === "region") {
      return (
        <RegionScreen
          region={region}
          onRegionChange={setRegion}
          onBack={() => setScreen("home")}
          onNext={() => setScreen("date")}
        />
      );
    }

    if (screen === "date") {
      return (
        <DateScreen
          dates={tripDates}
          onDatesChange={setTripDates}
          onBack={() => setScreen("region")}
          onNext={() => setScreen("tripType")}
        />
      );
    }

    if (screen === "tripType") {
      return (
        <TripTypeScreen
          tripTypes={tripTypes}
          onTripTypesChange={setTripTypes}
          onBack={() => setScreen("date")}
          onNext={createRecommendation}
        />
      );
    }

    if (screen === "savedTrips") {
      return (
        <SavedTripsScreen
          onBack={() => setScreen("home")}
          onSelect={openSavedTrip}
        />
      );
    }

    if (screen === "recommendation") {
      return (
        <RecommendationScreen
          onBack={() => setScreen("tripType")}
          onComplete={openChecklist}
          isReady={recommendationStatus === "ready"}
          errorMessage={recommendationError}
          onRetry={() => void createRecommendation(tripTypes)}
        />
      );
    }

    if (screen === "checklist") {
      return (
        <ChecklistScreen
          items={packingItems}
          weatherSummary={weatherSummary}
          onToggle={togglePackingItem}
          errorMessage={packingError?.message ?? null}
          onRetry={
            packingError
              ? () => void togglePackingItem(packingError.itemId)
              : undefined
          }
          onBack={() => {
            if (isShoppingOpen) {
              setIsShoppingOpen(false);
              return;
            }

            setScreen(checklistBackTarget);
          }}
          onReady={() => setScreen("ready")}
          onShopping={() => setIsShoppingOpen(true)}
        />
      );
    }

    if (screen === "ready") {
      return (
        <ReadyScreen
          onBack={() => setScreen("checklist")}
          onHome={() => setScreen("home")}
        />
      );
    }

    return null;
  })();

  const shouldShowBanner =
    (screen === "savedTrips" || screen === "checklist") && !isShoppingOpen;

  return (
    <div className="app-layout">
      <div className="app-layout__screen">{screenContent}</div>
      <ShoppingBottomSheet
        open={isShoppingOpen}
        tripId={tripId ?? ""}
        onClose={() => setIsShoppingOpen(false)}
      />
      {shouldShowBanner && <BottomBannerAd />}
    </div>
  );
}

export default App;
