"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useDialogKeyboard } from "@/hooks/useDialogKeyboard";
import { api } from "@/lib/api";
import type { Reward } from "@/types/api";

type RewardsWorkspaceProps = {
  balance: number | null;
  balanceError: boolean;
  onBalanceChange: (balance: number) => void;
};

export function RewardsWorkspace({ balance, balanceError, onBalanceChange }: RewardsWorkspaceProps) {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ rewardName: string; balance: number } | null>(null);
  const redeemDialogRef = useRef<HTMLElement>(null);
  const successDialogRef = useRef<HTMLElement>(null);

  useDialogKeyboard(Boolean(selectedReward), redeemDialogRef, () => !submitting && setSelectedReward(null));
  useDialogKeyboard(Boolean(success), successDialogRef, () => setSuccess(null));

  useEffect(() => {
    api.getRewards().then(setRewards).catch((requestError: Error) => setError(requestError.message)).finally(() => setLoading(false));
  }, []);

  const redeem = async () => {
    if (!selectedReward) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await api.redeemReward(selectedReward.id);
      onBalanceChange(result.coin_balance);
      setSuccess({ rewardName: result.reward_name, balance: result.coin_balance });
      setSelectedReward(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Couldn’t redeem this reward. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="rewards">
      <div className="rewards-heading">
        <div><p className="eyebrow">TURN SPEND INTO VALUE</p><h2>Rewards for you</h2><p>Choose a reward and redeem your earned coins in seconds.</p></div>
        <div className="rewards-balance"><span aria-hidden="true">✦</span><div><small>Available balance</small><strong>{balance === null ? "Loading…" : `${balance.toLocaleString("en-IN")} coins`}</strong></div></div>
      </div>
      {balanceError && <div className="rewards-error" role="alert">Your balance is temporarily unavailable. Redemption is disabled until it can be refreshed.</div>}
      {error && !selectedReward && <div className="rewards-error" role="alert">{error}</div>}
      <div className="rewards-grid">
        {loading && Array.from({ length: 5 }, (_, index) => <Card className="reward-card reward-card--loading" key={index}><span /><span /><span /></Card>)}
        {!loading && rewards.map((reward, index) => {
          const affordable = balance !== null && balance >= reward.coin_cost;
          return <Card className="reward-card" key={reward.id}>
            <div className={`reward-card__art reward-card__art--${index % 5}`} aria-hidden="true">{["⌁", "✦", "↗", "◌", "♥"][index % 5]}</div>
            <h3>{reward.name}</h3><p>{reward.description}</p>
            <div className="reward-card__footer"><strong>{reward.coin_cost.toLocaleString("en-IN")} coins</strong><Button disabled={!affordable || balance === null} onClick={() => { setError(null); setSelectedReward(reward); }} type="button" variant={affordable ? "primary" : "secondary"}>{affordable ? "Redeem" : "Need more coins"}</Button></div>
          </Card>;
        })}
      </div>

      {selectedReward && <div className="modal-backdrop" role="presentation" onMouseDown={() => !submitting && setSelectedReward(null)}>
        <section aria-labelledby="redeem-modal-title" aria-modal="true" className="reward-modal" onMouseDown={(event) => event.stopPropagation()} ref={redeemDialogRef} role="dialog">
          <p className="eyebrow">CONFIRM REDEMPTION</p><h2 id="redeem-modal-title">Redeem {selectedReward.name}?</h2>
          <p className="reward-modal__copy">This will deduct <strong>{selectedReward.coin_cost.toLocaleString("en-IN")} coins</strong> from your balance. Your redemption will be recorded instantly.</p>
          {error && <div className="rewards-error" role="alert">{error}</div>}
          <div className="modal-actions"><Button disabled={submitting} onClick={() => setSelectedReward(null)} type="button" variant="secondary">Cancel</Button><Button disabled={submitting} onClick={redeem} type="button">{submitting ? "Redeeming…" : "Confirm redemption"}</Button></div>
        </section>
      </div>}

      {success && <div className="modal-backdrop" role="presentation" onMouseDown={() => setSuccess(null)}>
        <section aria-labelledby="success-modal-title" aria-modal="true" className="reward-modal reward-modal--success" onMouseDown={(event) => event.stopPropagation()} ref={successDialogRef} role="dialog">
          <div className="success-mark" aria-hidden="true">✓</div><p className="eyebrow">REDEMPTION COMPLETE</p><h2 id="success-modal-title">It’s yours.</h2><p className="reward-modal__copy">{success.rewardName} has been redeemed. Your updated balance is <strong>{success.balance.toLocaleString("en-IN")} coins</strong>.</p><Button onClick={() => setSuccess(null)} type="button">Done</Button>
        </section>
      </div>}
    </section>
  );
}
