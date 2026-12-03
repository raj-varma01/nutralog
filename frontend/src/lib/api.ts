import type { Dashboard, HistoryDay, OnboardingInput, ParsedItem, Target, User } from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
export const TOKEN_KEY = "plate.idToken";
export const AUTH_EXPIRED_EVENT = "plate:auth-expired";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }

  if (res.status === 401) window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.error ?? "Something went wrong");
  return body as T;
}

const json = (data: unknown) => ({ body: JSON.stringify(data) });

export const api = {
  me: () => request<{ user: User; target: Target | null }>("/api/users/me"),
  onboard: (input: OnboardingInput) =>
    request<{ user: User; target: Target }>("/api/users/onboarding", { method: "POST", ...json(input) }),
  dashboard: (date: string) => request<Dashboard>(`/api/dashboard?date=${date}`),
  history: (date: string, days = 7) =>
    request<{ history: HistoryDay[] }>(`/api/dashboard/history?days=${days}&date=${date}`),
  parse: (text: string) => request<{ items: ParsedItem[] }>("/api/logs/parse", { method: "POST", ...json({ text }) }),
  saveLogs: (input: { logDate: string; rawInput: string; items: ParsedItem[] }) =>
    request<unknown>("/api/logs", { method: "POST", ...json(input) }),
  deleteLog: (id: string) => request<void>(`/api/logs/${id}`, { method: "DELETE" }),
};
