type AppHeaderProps = {
  onBack?: () => void;
};

export function AppHeader({ onBack }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__side">
        {onBack && (
          <button className="icon-button" type="button" onClick={onBack} aria-label="이전 화면">
            ‹
          </button>
        )}
        <span className="app-header__mini-bag" aria-hidden="true" />
        <span className="app-header__brand">Sumkit</span>
      </div>
      <div className="app-header__actions" aria-hidden="true">
      </div>
    </header>
  );
}
