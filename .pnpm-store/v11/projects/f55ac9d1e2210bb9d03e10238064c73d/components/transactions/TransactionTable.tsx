"use client";

import type { KeyboardEvent } from "react";

import type { SortBy, SortOrder, Transaction } from "@/types/api";

type TransactionTableProps = {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  sortBy: SortBy;
  sortOrder: SortOrder;
  onSort: (column: SortBy) => void;
  onSelect: (transaction: Transaction) => void;
  onRetry: () => void;
};

function formatMoney(value: string, currency: string) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

function statusLabel(status: Transaction["payment_status"]) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

export function TransactionTable({ transactions, loading, error, sortBy, sortOrder, onSort, onSelect, onRetry }: TransactionTableProps) {
  const sortLabel = (column: SortBy) => `${sortBy === column ? (sortOrder === "asc" ? "ascending" : "descending") : "not sorted"}`;
  const onRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, transaction: Transaction) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(transaction);
    }
  };

  return (
    <div className="table-wrap">
      <table className="transaction-table">
        <thead>
          <tr>
            <th><button aria-label={`Sort date, ${sortLabel("date")}`} className="sort-button" onClick={() => onSort("date")} type="button">Date <span aria-hidden="true">{sortBy === "date" ? (sortOrder === "asc" ? "↑" : "↓") : "↕"}</span></button></th>
            <th>Merchant</th><th>Category</th>
            <th><button aria-label={`Sort amount, ${sortLabel("amount")}`} className="sort-button" onClick={() => onSort("amount")} type="button">Amount <span aria-hidden="true">{sortBy === "amount" ? (sortOrder === "asc" ? "↑" : "↓") : "↕"}</span></button></th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {loading && Array.from({ length: 8 }, (_, index) => <tr className="transaction-table__loading" key={index}><td><span /></td><td><span /></td><td><span /></td><td><span /></td><td><span /></td></tr>)}
          {!loading && error && <tr><td className="table-state" colSpan={5}><strong>Couldn’t load transactions.</strong><span>{error}</span><button className="text-button" onClick={onRetry} type="button">Try again</button></td></tr>}
          {!loading && !error && transactions.length === 0 && <tr><td className="table-state" colSpan={5}><strong>No transactions match these filters.</strong><span>Try clearing a filter or changing your search.</span></td></tr>}
          {!loading && !error && transactions.map((transaction) => <tr className="transaction-table__row" key={transaction.id} onClick={() => onSelect(transaction)} onKeyDown={(event) => onRowKeyDown(event, transaction)} tabIndex={0}><td>{formatDate(transaction.transaction_at)}</td><td><strong>{transaction.merchant_name}</strong><span className="table-subtext">{transaction.payment_method}</span></td><td><span className="category-chip">{transaction.category}</span></td><td className="amount-cell">{formatMoney(transaction.amount, transaction.currency)}</td><td><span className={`status-badge status-badge--${transaction.payment_status.toLowerCase()}`}>{statusLabel(transaction.payment_status)}</span></td></tr>)}
        </tbody>
      </table>
    </div>
  );
}
