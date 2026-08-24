import type {
  Balance,
  CategorySpend,
  MonthlySpend,
  RedeemResult,
  Reward,
  Transaction,
  TransactionPage,
  TransactionQuery
} from "@/types/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers }
  });
  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as { detail?: string } | null;
    throw new ApiError(error?.detail ?? "Something went wrong. Please try again.", response.status);
  }
  return response.json() as Promise<T>;
}

function toQueryString(query: TransactionQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const string = params.toString();
  return string ? `?${string}` : "";
}

export const api = {
  getTransactions: (query: TransactionQuery) => request<TransactionPage>(`/api/transactions${toQueryString(query)}`),
  getTransaction: (id: number) => request<Transaction>(`/api/transactions/${id}`),
  getBalance: () => request<Balance>("/api/rewards/balance"),
  getRewards: () => request<Reward[]>("/api/rewards"),
  getCategorySpend: () => request<CategorySpend[]>("/api/analytics/category"),
  getMonthlySpend: () => request<MonthlySpend[]>("/api/analytics/monthly"),
  redeemReward: (rewardId: number) =>
    request<RedeemResult>("/api/rewards/redeem", { method: "POST", body: JSON.stringify({ reward_id: rewardId }) })
};
