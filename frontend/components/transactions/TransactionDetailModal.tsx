"use client";

import { useRef } from "react";

import { Button } from "@/components/ui/Button";
import { useDialogKeyboard } from "@/hooks/useDialogKeyboard";
import type { Transaction } from "@/types/api";

type TransactionDetailModalProps = { transaction: Transaction | null; onClose: () => void };

function formatMoney(value: string, currency: string) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeStyle: "short" }).format(new Date(value));
}

export function TransactionDetailModal({ transaction, onClose }: TransactionDetailModalProps) {
  const dialogRef = useRef<HTMLElement>(null);
  useDialogKeyboard(Boolean(transaction), dialogRef, onClose);

  if (!transaction) return null;

  const details = [
    ["Transaction ID", transaction.external_id],
    ["Date & time", formatDate(transaction.transaction_at)],
    ["Merchant", transaction.merchant_name],
    ["Category", transaction.category],
    ["Payment method", transaction.payment_method],
    ["Status", transaction.payment_status],
    ["Coins earned", `${transaction.reward_coins} coins`]
  ];

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section aria-describedby="transaction-modal-description" aria-labelledby="transaction-modal-title" aria-modal="true" className="transaction-modal" onMouseDown={(event) => event.stopPropagation()} ref={dialogRef} role="dialog">
        <div className="modal-header">
          <div>
            <p className="eyebrow">TRANSACTION DETAILS</p>
            <h2 id="transaction-modal-title">{transaction.merchant_name}</h2>
          </div>
          <button aria-label="Close transaction details" className="modal-close" onClick={onClose} type="button">×</button>
        </div>
        <p className="modal-amount" id="transaction-modal-description">{formatMoney(transaction.amount, transaction.currency)}</p>
        <dl className="transaction-details">
          {details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <Button className="modal-done" onClick={onClose} type="button">Done</Button>
      </section>
    </div>
  );
}
