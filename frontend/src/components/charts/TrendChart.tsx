"use client";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function TrendChart({ points }: { points: Array<{ date: string; amount: number }> }) {
  if (!points.length) {
    return <div className="flex h-56 items-center justify-center text-sm text-[var(--auth-muted)]">No trend data yet</div>;
  }

  const maxAmount = Math.max(...points.map((point) => point.amount), 1);
  const path = points
    .map((point, index) => {
      const x = points.length === 1 ? 20 : 20 + (index / (points.length - 1)) * 300;
      const y = 180 - (point.amount / maxAmount) * 140;
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 340 200" className="h-56 w-full">
      {[40, 80, 120, 160].map((y) => (
        <line key={y} x1="20" y1={y} x2="320" y2={y} stroke="var(--auth-border)" strokeWidth="1" />
      ))}
      <path d={path} fill="none" stroke="var(--auth-accent)" strokeWidth="4" strokeLinecap="round" />
      {points.map((point, index) => {
        const x = points.length === 1 ? 20 : 20 + (index / (points.length - 1)) * 300;
        const y = 180 - (point.amount / maxAmount) * 140;
        return (
          <g key={`${point.date}-${index}`}>
            <circle cx={x} cy={y} r="4.5" fill="var(--auth-accent)" />
            <text x={x} y="194" textAnchor="middle" fontSize="10" fill="var(--auth-muted)">
              {new Date(point.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
