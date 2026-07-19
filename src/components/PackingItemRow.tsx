import type { PackingItemIconKey } from "../utils/iconKey";
import { iconKeyToEmoji } from "../utils/iconKey";

type PackingItemRowProps = {
  iconKey: PackingItemIconKey;
  title: string;
  description: string;
  checked?: boolean;
  onToggle?: () => void;
  actionLabel?: string;
  onAction?: () => void;
};

export function PackingItemRow({
  iconKey,
  title,
  description,
  checked,
  onToggle,
  actionLabel,
  onAction,
}: PackingItemRowProps) {
  return (
    <div className="packing-row">
      <span className="packing-row__emoji" aria-hidden="true">
        {iconKeyToEmoji(iconKey)}
      </span>
      <div className="packing-row__copy">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      {onToggle && (
        <button
          className={`check-button${checked ? " check-button--checked" : ""}`}
          type="button"
          aria-label={`${title} ${checked ? "준비 해제" : "준비 완료"}`}
          aria-pressed={checked}
          onClick={onToggle}
        >
          ✓
        </button>
      )}
      {actionLabel && onAction && (
        <button className="row-action" type="button" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
