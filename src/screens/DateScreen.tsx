import { Button } from "@toss/tds-mobile";
import { useMemo, useState } from "react";
import { ScreenShell } from "../components/ScreenShell";

export type TripDates = {
  startDate: string | null;
  endDate: string | null;
  isDayTrip: boolean;
};

type DateScreenProps = {
  dates: TripDates;
  onDatesChange: (dates: TripDates) => void;
  onBack: () => void;
  onNext: () => void;
};

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fromDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(dateKey: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(fromDateKey(dateKey));
}

function getTripNights(startDate: string, endDate: string) {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  return Math.round((fromDateKey(endDate).getTime() - fromDateKey(startDate).getTime()) / millisecondsPerDay);
}

export function DateScreen({ dates, onDatesChange, onBack, onNext }: DateScreenProps) {
  const today = useMemo(() => new Date(), []);
  const initialDate = dates.startDate ? fromDateKey(dates.startDate) : today;
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1),
  );

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const todayKey = toDateKey(today);
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const canMoveToPreviousMonth = visibleMonth.getTime() > currentMonth.getTime();
  const firstWeekday = new Date(year, month, 1).getDay();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const calendarCells = Array.from({ length: firstWeekday + lastDay }, (_, index) =>
    index < firstWeekday ? null : index - firstWeekday + 1,
  );

  const moveMonth = (amount: number) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  };

  const moveToCurrentMonth = () => {
    setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const selectDate = (dateKey: string) => {
    if (dates.isDayTrip) {
      onDatesChange({ ...dates, startDate: dateKey, endDate: dateKey });
      return;
    }

    if (!dates.startDate || dates.endDate) {
      onDatesChange({ ...dates, startDate: dateKey, endDate: null });
      return;
    }

    if (dateKey < dates.startDate) {
      onDatesChange({ ...dates, startDate: dateKey, endDate: dates.startDate });
      return;
    }

    onDatesChange({ ...dates, endDate: dateKey });
  };

  const toggleDayTrip = () => {
    const isDayTrip = !dates.isDayTrip;
    onDatesChange({
      ...dates,
      isDayTrip,
      endDate: isDayTrip ? dates.startDate : null,
    });
  };

  const selectionComplete = Boolean(dates.startDate && dates.endDate);
  const nights = selectionComplete
    ? getTripNights(dates.startDate as string, dates.endDate as string)
    : 0;

  return (
    <ScreenShell
      title="여행 날짜를 선택해주세요"
      description={dates.isDayTrip ? "여행하는 하루를 선택해주세요" : "출발일을 누른 뒤 돌아오는 날을 선택해주세요"}
      onBack={onBack}
      progress={0.58}
      bodyClassName="trip-setup-screen date-screen"
      bottom={
        <Button display="full" size="xlarge" disabled={!selectionComplete} onClick={onNext}>
          다음
        </Button>
      }
    >
      <button
        type="button"
        className={`day-trip-toggle${dates.isDayTrip ? " day-trip-toggle--selected" : ""}`}
        aria-pressed={dates.isDayTrip}
        onClick={toggleDayTrip}
      >
        <span className="day-trip-toggle__check" aria-hidden="true">✓</span>
        <span><strong>당일치기</strong><small>하루 동안 다녀오는 여행이에요</small></span>
      </button>

      <section className="calendar" aria-label="여행 날짜 선택 달력">
        <div className="calendar__header">
          <strong className="calendar__month" aria-live="polite">{year}년 {month + 1}월</strong>
          <div className="calendar__controls" aria-label="달 이동">
            <button
              type="button"
              aria-label="이전 달"
              disabled={!canMoveToPreviousMonth}
              onClick={() => moveMonth(-1)}
            >
              ‹
            </button>
            <button type="button" className="calendar__today" onClick={moveToCurrentMonth}>이번 달</button>
            <button type="button" aria-label="다음 달" onClick={() => moveMonth(1)}>›</button>
          </div>
        </div>
        <div className="calendar__week" aria-hidden="true">
          {weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}
        </div>
        <div className="calendar__days">
          {calendarCells.map((day, index) => {
            if (day === null) return <span key={`empty-${index}`} />;

            const dateKey = toDateKey(new Date(year, month, day));
            const isStart = dates.startDate === dateKey;
            const isEnd = dates.endDate === dateKey;
            const isSelected = isStart || isEnd;
            const isInRange = Boolean(
              dates.startDate && dates.endDate && dateKey > dates.startDate && dateKey < dates.endDate,
            );
            const isToday = todayKey === dateKey;
            const isPast = dateKey < todayKey;
            const classNames = [
              isSelected ? "calendar__selected" : "",
              isInRange ? "calendar__in-range" : "",
              isToday ? "calendar__today-date" : "",
            ].filter(Boolean).join(" ");

            return (
              <button
                className={classNames}
                key={dateKey}
                type="button"
                disabled={isPast}
                aria-label={`${year}년 ${month + 1}월 ${day}일${isPast ? ", 선택할 수 없는 지난 날짜" : ""}${isStart ? ", 출발일" : ""}${isEnd ? ", 도착일" : ""}`}
                aria-pressed={isSelected || isInRange}
                onClick={() => selectDate(dateKey)}
              >
                {day}
              </button>
            );
          })}
        </div>
      </section>

      <div className="date-selection" aria-live="polite">
        <div><span>출발</span><strong>{dates.startDate ? formatDate(dates.startDate) : "날짜 선택"}</strong></div>
        <span className="date-selection__arrow" aria-hidden="true">→</span>
        <div><span>{dates.isDayTrip ? "여행일" : "도착"}</span><strong>{dates.endDate ? formatDate(dates.endDate) : "날짜 선택"}</strong></div>
        {selectionComplete && <p>{dates.isDayTrip ? "당일치기" : `${nights}박 ${nights + 1}일`}</p>}
      </div>
    </ScreenShell>
  );
}
