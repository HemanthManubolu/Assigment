"use client";

import { useEffect, useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Sector, Tooltip, XAxis, YAxis, Bar, BarChart } from "recharts";

import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";
import type { CategorySpend, MonthlySpend } from "@/types/api";

type AnalyticsSectionProps = {
  activeCategory: string;
  onCategorySelect: (category: string) => void;
};

const CHART_COLORS = ["#355cff", "#7650e8", "#13a580", "#e19936", "#d5577b", "#3f7ac7", "#7386a6", "#a463da", "#16879a", "#c88458", "#97a2b5"];

function formatCompactMoney(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function monthLabel(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit" }).format(new Date(year, monthNumber - 1, 1));
}

export function AnalyticsSection({ activeCategory, onCategorySelect }: AnalyticsSectionProps) {
  const [categorySpend, setCategorySpend] = useState<CategorySpend[]>([]);
  const [monthlySpend, setMonthlySpend] = useState<MonthlySpend[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getCategorySpend(), api.getMonthlySpend()])
      .then(([categories, monthly]) => { setCategorySpend(categories); setMonthlySpend(monthly); })
      .catch((requestError: Error) => setError(requestError.message));
  }, []);

  const categoryData = useMemo(() => categorySpend.map((item) => ({ name: item.category, value: Number(item.amount) })), [categorySpend]);
  const monthlyData = useMemo(() => monthlySpend.map((item) => ({ month: monthLabel(item.month), amount: Number(item.amount) })), [monthlySpend]);

  return (
    <section className="analytics-section" aria-label="Spending analytics">
      <div className="analytics-heading"><div><p className="eyebrow">SPENDING ANALYTICS</p><h2>Your spending, in context</h2></div><p>Charts include completed, positive payments.</p></div>
      {error && <div className="analytics-error" role="alert">Couldn’t load analytics. {error}</div>}
      <div className="analytics-grid">
        <Card className="analytics-card">
          <div className="analytics-card__heading"><div><h3>Spend by category</h3><p>Click a slice to filter transactions.</p></div>{activeCategory && <button className="analytics-clear" onClick={() => onCategorySelect("")} type="button">Clear {activeCategory}</button>}</div>
          <div className="chart-area chart-area--pie">
            {!error && categoryData.length === 0 && <div className="chart-loading">Loading category spending…</div>}
            {categoryData.length > 0 && (
              <div className="pie-chart-shell">
                <div className="pie-chart-visual">
                  <ResponsiveContainer height="100%" width="100%">
                    <PieChart>
                      <Pie
                        activeIndex={activeCategory ? Math.max(0, categoryData.findIndex((item) => item.name === activeCategory)) : undefined}
                        activeShape={(props: any) => <Sector {...props} outerRadius={88} />}
                        cursor="pointer"
                        data={categoryData}
                        dataKey="value"
                        innerRadius={54}
                        onClick={(slice) => onCategorySelect(slice.name === activeCategory ? "" : slice.name)}
                        outerRadius={79}
                        paddingAngle={3}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                            key={entry.name}
                            opacity={activeCategory && activeCategory !== entry.name ? .38 : 1}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCompactMoney(Number(value))} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="chart-legend-list" aria-label="Spend by category legend">
                  {categoryData.map((entry, index) => {
                    const isActive = entry.name === activeCategory;
                    const isDimmed = Boolean(activeCategory) && !isActive;
                    return (
                      <li className={isDimmed ? "chart-legend-item chart-legend-item--dimmed" : "chart-legend-item"} key={entry.name}>
                        <span className="legend-swatch" style={{ background: CHART_COLORS[index % CHART_COLORS.length] }} />
                        <span className="chart-legend-label">{entry.name}</span>
                        <span className="chart-legend-value">{formatCompactMoney(entry.value)}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </Card>
        <Card className="analytics-card">
          <div className="analytics-card__heading"><div><h3>Monthly spending</h3><p>Completed spend over time.</p></div><span className="analytics-total">{formatCompactMoney(monthlyData.reduce((sum, item) => sum + item.amount, 0))}</span></div>
          <div className="chart-area">
            {!error && monthlyData.length === 0 && <div className="chart-loading">Loading monthly spending…</div>}
            {monthlyData.length > 0 && <ResponsiveContainer height="100%" width="100%"><BarChart data={monthlyData} margin={{ left: -18, right: 5, top: 10, bottom: 0 }}><XAxis axisLine={false} dataKey="month" fontSize={10} tickLine={false} /><YAxis axisLine={false} fontSize={10} tickFormatter={formatCompactMoney} tickLine={false} width={46} /><Tooltip cursor={{ fill: "#f0f3ff" }} formatter={(value) => formatCompactMoney(Number(value))} /><Bar dataKey="amount" fill="#355cff" maxBarSize={38} radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>}
          </div>
        </Card>
      </div>
    </section>
  );
}
