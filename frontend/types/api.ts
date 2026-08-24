export type PaymentStatus = "SUCCESS" | "FAILED" | "PENDING";
export type SortBy = "date" | "amount";
export type SortOrder = "asc" | "desc";

export interface Transaction {
  id: number;
  external_id: string;
  merchant_name: string;
  category: string;
  amount: string;
  currency: string;
  transaction_at: string;
  payment_status: PaymentStatus;
  payment_method: string;
  reward_coins: number;
}

export interface TransactionPage {
  items: Transaction[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface TransactionQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: PaymentStatus;
  date_from?: string;
  date_to?: string;
  min_amount?: string;
  max_amount?: string;
  sort_by?: SortBy;
  sort_order?: SortOrder;
}

export interface Reward {
  id: number;
  name: string;
  description: string;
  coin_cost: number;
}

export interface Balance {
  coin_balance: number;
}

export interface CategorySpend {
  category: string;
  amount: string;
}

export interface MonthlySpend {
  month: string;
  amount: string;
}

export interface RedeemResult {
  redemption_id: number;
  reward_id: number;
  reward_name: string;
  coins_spent: number;
  coin_balance: number;
  status: string;
}
