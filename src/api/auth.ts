import { apiFetch, clearAccessToken, setAccessToken } from "./client";

export type LoginResponse = {
  memberId: number;
  accessToken: string;
  isNewMember: boolean;
};

export type LoginRequest = {
  authorizationCode: string;
  referrer: "DEFAULT" | "SANDBOX";
};

export const isMockAuthEnabled = import.meta.env.VITE_USE_MOCK_AUTH === "true";

const MOCK_LOGIN_DELAY_MS = 500;

export async function loginWithToss(
  request: LoginRequest,
): Promise<LoginResponse> {
  if (isMockAuthEnabled) {
    void request;
    await new Promise((resolve) => setTimeout(resolve, MOCK_LOGIN_DELAY_MS));

    const mockLogin: LoginResponse = {
      memberId: 1,
      accessToken: "mock-service-access-token",
      isNewMember: true,
    };

    setAccessToken(mockLogin.accessToken);
    return mockLogin;
  }

  const response = await apiFetch(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify(request),
    },
    false,
  );

  const login = (await response.json()) as LoginResponse;

  if (!login.accessToken) {
    throw new Error("LOGIN_RESPONSE_ACCESS_TOKEN_MISSING");
  }

  setAccessToken(login.accessToken);
  return login;
}

export function logout(): void {
  clearAccessToken();
}
