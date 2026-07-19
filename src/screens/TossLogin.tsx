import { useState } from "react";
import { appLogin } from "@apps-in-toss/web-framework";
import { Button } from "@toss/tds-mobile";
import { isMockAuthEnabled, loginWithToss } from "../api/auth";
import { ApiError } from "../api/client";

type TossLoginProps = {
  onLogin: () => void;
};

function getLoginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.errorCode) {
      case "INVALID_AUTH_CODE":
        return "로그인 정보가 만료됐어요. 다시 로그인해 주세요.";
      case "MISSING_PARAMETER":
        return "로그인 정보가 올바르지 않아요. 다시 시도해 주세요.";
      case "TOSS_TOKEN_FAILED":
        return "토스 인증을 완료하지 못했어요. 다시 시도해 주세요.";
      case "USER_KEY_NOT_FOUND":
        return "사용자 정보를 찾지 못했어요. 다시 로그인해 주세요.";
      case "TOSS_INTERNAL_ERROR":
        return "토스 로그인 서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.";
    }
  }

  return "로그인을 완료하지 못했어요. 다시 시도해 주세요.";
}

export function TossLogin({ onLogin }: TossLoginProps) {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async () => {
    if (isLoggingIn) {
      return;
    }

    setIsLoggingIn(true);
    setErrorMessage(null);

    try {
      const loginResult = isMockAuthEnabled
        ? {
            authorizationCode: "mock-authorization-code",
            referrer: "SANDBOX" as const,
          }
        : await appLogin();

      await loginWithToss(loginResult);

      onLogin();
    } catch (error) {
      console.error("토스 로그인에 실패했습니다.", error);
      setErrorMessage(getLoginErrorMessage(error));
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <main className="start-screen toss-login-screen">
      <section className="toss-login-brand" aria-label="앱인토스">
        <img
          className="toss-login-brand__logo"
          src={`${import.meta.env.BASE_URL}appsintoss-logo.png`}
          alt="앱인토스"
        />
      </section>
      <section className="login-area" aria-label="로그인">
        {errorMessage !== null && (
          <p
            role="alert"
            style={{
              margin: "0 0 12px",
              color: "#f04452",
              fontSize: "14px",
              lineHeight: 1.5,
              textAlign: "center",
            }}
          >
            {errorMessage}
          </p>
        )}
        <Button
          as="button"
          color="primary"
          display="full"
          size="xlarge"
          variant="fill"
          disabled={isLoggingIn}
          onClick={handleLogin}
        >
          {isLoggingIn ? "로그인하고 있어요" : "토스 로그인"}
        </Button>
      </section>
    </main>
  );
}
