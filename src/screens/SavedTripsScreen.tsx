import { useEffect, useState } from "react";
import { Button } from "@toss/tds-mobile";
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
  const [openingTripId, setOpeningTripId] = useState<string | null>(null);
  const [openError, setOpenError] = useState<{
    tripId: string;
    message: string;
  } | null>(null);

  const openTrip = async (tripId: string) => {
    if (openingTripId !== null) return;

    setOpeningTripId(tripId);
    setOpenError(null);

    try {
      await onSelect(tripId);
    } catch (error) {
      console.error("저장된 여행을 열지 못했습니다.", error);
      setOpenError({
        tripId,
        message: "저장된 여행을 열지 못했어요. 다시 시도해 주세요.",
      });
    } finally {
      setOpeningTripId(null);
    }
  };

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
      {openError && (
        <div className="inline-error" role="alert">
          <p>{openError.message}</p>
          <Button
            size="small"
            variant="weak"
            onClick={() => void openTrip(openError.tripId)}
          >
            다시 시도
          </Button>
        </div>
      )}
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
            disabled={openingTripId !== null}
            onClick={() => void openTrip(trip.tripId)}
          >
            <span aria-hidden="true">
              {iconKeyToEmoji(trip.weatherIconKey)}
            </span>
            <span>
              <strong>
                {openingTripId === trip.tripId
                  ? "여행을 불러오는 중이에요"
                  : `${trip.destination} 여행`}
              </strong>
              <small>{formatTripDate(trip.startDate, trip.endDate)}</small>
            </span>
            <span>›</span>
          </button>
        ))}
      </div>
    </ScreenShell>
  );
}
