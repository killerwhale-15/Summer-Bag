import { useEffect } from "react";

type StartScreenProps = {
  onFinished: () => void;
};

export function StartScreen({ onFinished }: StartScreenProps) {
  useEffect(() => {
    const timerId = window.setTimeout(onFinished, 1500);

    return () => window.clearTimeout(timerId);
  }, [onFinished]);

  return (
    <main className="start-screen">
      <section className="brand" aria-label="SUMKIT">
        <img
          className="brand__logo"
          src={`${import.meta.env.BASE_URL}sumkit-logo.svg`}
          alt=""
        />
        <h1 className="brand__name">SUMKIT</h1>
        <p className="brand__description">
          여행 준비물을 AI가 추천하는 서비스
        </p>
      </section>
    </main>
  );
}
