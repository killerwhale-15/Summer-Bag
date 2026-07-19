const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL ?? "/api/v2"
).replace(/\/$/, "");

const ACCESS_TOKEN_KEY = "summer-bag-access-token";

type ApiErrorResponse = {
  errorCode?: string;
  message?: string;
};

export class ApiError extends Error {
  status: number;
  errorCode?: string;

  constructor(status: number, message: string, errorCode?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
  }
}

export function getAccessToken(): string | null {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(accessToken: string): void {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
}

export function clearAccessToken(): void {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
}

export async function apiFetch(
  path: string,
  init: RequestInit = {},
  requiresAuth = true,
): Promise<Response> {
  const headers = new Headers(init.headers);

  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (requiresAuth) {
    const accessToken = getAccessToken();

    if (!accessToken) {
      throw new ApiError(401, "로그인이 필요해요.", "ACCESS_TOKEN_MISSING");
    }

    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers,
  });

  if (response.ok) {
    return response;
  }

  let errorBody: ApiErrorResponse | undefined;

  try {
    errorBody = (await response.json()) as ApiErrorResponse;
  } catch {
    errorBody = undefined;
  }

  if (response.status === 401) {
    clearAccessToken();
  }

  throw new ApiError(
    response.status,
    errorBody?.message ?? `API 요청에 실패했습니다. (${response.status})`,
    errorBody?.errorCode,
  );
}
