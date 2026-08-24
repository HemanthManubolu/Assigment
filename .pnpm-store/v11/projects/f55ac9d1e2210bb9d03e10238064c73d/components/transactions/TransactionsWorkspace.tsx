"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { TransactionDetailModal } from "@/components/transactions/TransactionDetailModal";
import { type FilterDraft, TransactionFilters } from "@/components/transactions/TransactionFilters";
import { TransactionTable } from "@/components/transactions/TransactionTable";
import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";
import type { SortBy, SortOrder, Transaction, TransactionPage, TransactionQuery } from "@/types/api";

const EMPTY_FILTERS: FilterDraft = { search: "", category: "", status: "", dateFrom: "", dateTo: "", minAmount: "", maxAmount: "" };
const EMPTY_PAGE: TransactionPage = { items: [], page: 1, limit: 25, total: 0, total_pages: 0 };

type TransactionsWorkspaceProps = {
  categoryFilter: string;
  onCategoryFilterChange: (category: string) => void;
};

export function TransactionsWorkspace({ categoryFilter, onCategoryFilterChange }: TransactionsWorkspaceProps) {
  const [filters, setFilters] = useState<FilterDraft>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortBy>("date");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [result, setResult] = useState<TransactionPage>(EMPTY_PAGE);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (filters.category !== categoryFilter) {
      setPage(1);
      setFilters((current) => ({ ...current, category: categoryFilter }));
    }
  }, [categoryFilter, filters.category]);

  const query = useMemo<TransactionQuery>(() => ({
    page, limit: 25, search: filters.search, category: filters.category, status: filters.status || undefined,
    date_from: filters.dateFrom, date_to: filters.dateTo, min_amount: filters.minAmount, max_amount: filters.maxAmount,
    sort_by: sortBy, sort_order: sortOrder
  }), [filters, page, sortBy, sortOrder]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      Object.entries(query).forEach(([key, value]) => { if (value) params.set(key, String(value)); });
      window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
      setLoading(true);
      setError(null);
      api.getTransactions(query).then(setResult).catch((requestError: Error) => setError(requestError.message)).finally(() => setLoading(false));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query, retryToken]);

  const updateFilters = useCallback((next: FilterDraft) => {
    setPage(1);
    setFilters(next);
    if (next.category !== filters.category) onCategoryFilterChange(next.category);
  }, [filters.category, onCategoryFilterChange]);
  const updateSort = useCallback((column: SortBy) => {
    setPage(1);
    if (column === sortBy) setSortOrder((current) => current === "asc" ? "desc" : "asc");
    else { setSortBy(column); setSortOrder("desc"); }
  }, [sortBy]);

  return (
    <>
      <Card className="transactions-panel" id="transactions">
        <div className="section-heading transactions-panel__header">
          <div><p className="eyebrow">ACTIVITY</p><h2>Transactions</h2><p className="section-copy">Search, filter, or sort your complete payment history.</p></div>
          <span className="result-count">{loading ? "Loading…" : `${result.total.toLocaleString("en-IN")} results`}</span>
        </div>
        <TransactionFilters onChange={updateFilters} onClear={() => updateFilters(EMPTY_FILTERS)} value={filters} />
        <TransactionTable error={error} loading={loading} onRetry={() => setRetryToken((value) => value + 1)} onSelect={setSelected} onSort={updateSort} sortBy={sortBy} sortOrder={sortOrder} transactions={result.items} />
        <div className="pagination" aria-label="Transaction pagination">
          <p>Page {result.page} of {result.total_pages || 1}</p>
          <div><button disabled={loading || page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))} type="button">Previous</button><button disabled={loading || page >= result.total_pages} onClick={() => setPage((current) => current + 1)} type="button">Next</button></div>
        </div>
      </Card>
      <TransactionDetailModal onClose={() => setSelected(null)} transaction={selected} />
    </>
  );
}
