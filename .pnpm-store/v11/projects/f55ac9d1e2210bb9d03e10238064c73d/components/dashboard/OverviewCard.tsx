import { Card } from "@/components/ui/Card";

type OverviewCardProps = {
  label: string;
  value: string;
  detail: string;
  accent: "blue" | "violet" | "orange" | "green";
};

export function OverviewCard({ label, value, detail, accent }: OverviewCardProps) {
  return (
    <Card className="overview-card">
      <div className={`overview-card__icon overview-card__icon--${accent}`} aria-hidden="true">✦</div>
      <p className="eyebrow">{label}</p>
      <p className="overview-card__value">{value}</p>
      <p className="overview-card__detail">{detail}</p>
    </Card>
  );
}
