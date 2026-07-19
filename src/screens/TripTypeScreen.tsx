import { Button } from "@toss/tds-mobile";
import { useState } from "react";
import type { ActivityType } from "../api/recommendations";
import { ChoiceCard } from "../components/ChoiceCard";
import { ScreenShell } from "../components/ScreenShell";

type TripTypeScreenProps = {
  tripTypes: ActivityType[];
  onTripTypesChange: (types: ActivityType[]) => void;
  onBack: () => void;
  onNext: (types: ActivityType[]) => Promise<void>;
};

const tripTypeOptions: Array<{
  emoji: string;
  label: string;
  value: ActivityType;
}> = [
  { emoji: "🏕️", label: "캠핑", value: "CAMPING" },
  { emoji: "⛰️", label: "등산", value: "HIKING" },
  { emoji: "🏖️", label: "바다", value: "SEA" },
  { emoji: "🧥", label: "쇼핑", value: "SHOPPING" },
  { emoji: "🏠", label: "관광", value: "SIGHTSEEING" },
  { emoji: "🍟", label: "맛집 탐방", value: "FOOD_TOUR" },
  { emoji: "🚗", label: "드라이브", value: "DRIVING" },
];

export function TripTypeScreen({
  tripTypes: selectedTripTypes,
  onTripTypesChange,
  onBack,
  onNext,
}: TripTypeScreenProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");

  const selectTripType = (type: ActivityType) => {
    onTripTypesChange(
      selectedTripTypes.includes(type)
        ? selectedTripTypes.filter((selectedType) => selectedType !== type)
        : [...selectedTripTypes, type],
    );
    setSubmissionError("");
  };

  const submitTripType = async () => {
    if (selectedTripTypes.length === 0 || isSubmitting) return;

    setIsSubmitting(true);

    try {
      await onNext(selectedTripTypes);
    } catch (error) {
      setSubmissionError(
        error instanceof Error
          ? error.message
          : "여행 정보를 전송하지 못했어요. 다시 시도해주세요.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenShell
      title="여행 유형을 선택해주세요"
      description="더 정확한 추천을 받을 수 있어요"
      onBack={onBack}
      progress={0.96}
      bodyClassName="trip-setup-screen type-screen"
      bottom={
        <Button
          display="full"
          size="xlarge"
          disabled={selectedTripTypes.length === 0 || isSubmitting}
          onClick={() => void submitTripType()}
        >
          {isSubmitting ? "추천을 만들고 있어요" : "AI 추천받기"}
        </Button>
      }
    >
      <div className="choice-grid">
        {tripTypeOptions.map(({ emoji, label, value }) => (
          <ChoiceCard
            key={value}
            emoji={emoji}
            label={label}
            selected={selectedTripTypes.includes(value)}
            onClick={() => selectTripType(value)}
          />
        ))}
      </div>
      {isSubmitting && (
        <p className="trip-type-status" role="status">
          여행 정보를 전송하고 있어요.
        </p>
      )}
      {submissionError && (
        <p className="trip-type-error" role="alert">
          {submissionError}
        </p>
      )}
    </ScreenShell>
  );
}
