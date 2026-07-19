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
      </section>
    </main>
  );
}
