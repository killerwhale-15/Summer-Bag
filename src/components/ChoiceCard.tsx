type ChoiceCardProps = {
  emoji: string;
  label: string;
  selected?: boolean;
  onClick: () => void;
};

export function ChoiceCard({ emoji, label, selected = false, onClick }: ChoiceCardProps) {
  return (
    <button
      className={`choice-card${selected ? " choice-card--selected" : ""}`}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
    >
      <span className="choice-card__emoji" aria-hidden="true">
        {emoji}
      </span>
      <span>{label}</span>
    </button>
  );
}
