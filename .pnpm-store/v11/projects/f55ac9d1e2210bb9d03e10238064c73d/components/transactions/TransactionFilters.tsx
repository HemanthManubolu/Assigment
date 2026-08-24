"use client";

import type { ChangeEvent } from "react";

import type { PaymentStatus } from "@/types/api";

export type FilterDraft = {
  search: string;
  category: string;
  status: PaymentStatus | "";
  dateFrom: string;
  dateTo: string;
  minAmount: string;
  maxAmount: string;
};

type TransactionFiltersProps = {
  value: FilterDraft;
  onChange: (value: FilterDraft) => void;
  onClear: () => void;
};

const categories = ["Food & Dining", "Shopping", "Travel", "Utilities", "Health", "Education", "Entertainment", "Groceries", "Fuel", "Insurance", "Uncategorized"];

export function TransactionFilters({ value, onChange, onClear }: TransactionFiltersProps) {
  const update = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    onChange({ ...value, [event.target.name]: event.target.value });
  };

  return (
    <form className="transaction-filters" onSubmit={(event) => event.preventDefault()} aria-label="Transaction filters">
      <label className="filter-field filter-field--search">
        <span>Search merchant</span>
        <input name="search" value={value.search} onChange={update} placeholder="Search Amazon, Uber…" autoComplete="off" />
      </label>
      <label className="filter-field">
        <span>Category</span>
        <select name="category" value={value.category} onChange={update}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
      </label>
      <label className="filter-field">
        <span>Status</span>
        <select name="status" value={value.status} onChange={update}>
          <option value="">All statuses</option>
          <option value="SUCCESS">Successful</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </select>
      </label>
      <label className="filter-field">
        <span>From date</span>
        <input name="dateFrom" value={value.dateFrom} onChange={update} type="date" />
      </label>
      <label className="filter-field">
        <span>To date</span>
        <input name="dateTo" value={value.dateTo} onChange={update} type="date" />
      </label>
      <label className="filter-field filter-field--amount">
        <span>Min amount</span>
        <input name="minAmount" value={value.minAmount} onChange={update} inputMode="decimal" min="0" placeholder="₹ 0" type="number" />
      </label>
      <label className="filter-field filter-field--amount">
        <span>Max amount</span>
        <input name="maxAmount" value={value.maxAmount} onChange={update} inputMode="decimal" min="0" placeholder="No limit" type="number" />
      </label>
      <button className="clear-filters" type="button" onClick={onClear}>Clear filters</button>
    </form>
  );
}
