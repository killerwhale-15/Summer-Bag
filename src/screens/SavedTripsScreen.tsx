import { useEffect, useState } from "react";
import { getTrips, type TripSummary } from "../api/recommendations";
import { ScreenShell } from "../components/ScreenShell";
import { iconKeyToEmoji } from "../utils/iconKey";

type SavedTripsScreenProps = {
  onBack: () => void;
  onSelect: (tripId: string) => void | Promise<void>;
};

function formatTripDate(startDate: string, endDate: string): string {
  return `${startDate.replace(/-/g, ".")} ~ ${endDate.replace(/-/g, ".")}`;
}

export function SavedTripsScreen({ onBack, onSelect }: SavedTripsScreenProps) {
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    void getTrips()
      .then((result) => {
        if (isMounted) setTrips(result.trips);
      })
      .catch((error: unknown) => {
        if (!isMounted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "저장된 여행을 불러오지 못했어요.",
        );
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <ScreenShell
      title="기존 저장된 목록"
      description="AI가 추천한 Summer Bag을 다시 확인해보세요"
      onBack={onBack}
      compact
    >
      {isLoading && (
        <p className="saved-trips-message" role="status">
          <strong>여행 목록을 불러오고 있어요.</strong>
        </p>
      )}
      {errorMessage && <p role="alert">{errorMessage}</p>}
      {!isLoading && !errorMessage && trips.length === 0 && (
        <p className="saved-trips-message" role="status">
          <strong>저장된 추천 내용이 없습니다</strong>
        </p>
      )}
      <div className="saved-trip-list">
        {trips.map((trip) => (
          <button
            key={trip.tripId}
            type="button"
            onClick={() => void onSelect(trip.tripId)}
          >
            <span aria-hidden="true">
              {iconKeyToEmoji(trip.weatherIconKey)}
            </span>
            <span>
              <strong>{trip.destination} 여행</strong>
              <small>{formatTripDate(trip.startDate, trip.endDate)}</small>
            </span>
            <span>›</span>
          </button>
        ))}
      </div>
    </ScreenShell>
  );
}
