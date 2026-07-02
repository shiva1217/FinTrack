"use client";

const colors = ["#f4a17e", "#1e3a8a", "#10b981", "#ef4444", "#8b5cf6", "#f59e0b"];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PieChart({ items }: { items: Array<{ name: string; amount: number }> }) {
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const segments = items.reduce<Array<{ name: string; percent: number; offset: number; color: string }>>(
    (allSegments, item, index) => {
      const usedOffset =
        allSegments.length > 0
          ? allSegments[allSegments.length - 1].offset + allSegments[allSegments.length - 1].percent
          : 0;

      allSegments.push({
        name: item.name,
        percent: (item.amount / total) * 100,
        offset: usedOffset,
        color: colors[index % colors.length],
      });

      return allSegments;
    },
    [],
  );

  if (!items.length || total === 0) {
    return <div className="flex h-56 items-center justify-center text-sm text-[var(--auth-muted)]">No category data yet</div>;
  }

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
      <svg viewBox="0 0 42 42" className="mx-auto h-56 w-56 -rotate-90">
        {segments.map((segment) => (
          <circle
            key={segment.name}
            cx="21"
            cy="21"
            r="15.915"
            fill="transparent"
            stroke={segment.color}
            strokeWidth="7"
            strokeDasharray={`${segment.percent} ${100 - segment.percent}`}
            strokeDashoffset={-segment.offset}
          />
        ))}
      </svg>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={item.name} className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
              <span className="text-sm">{item.name}</span>
            </div>
            <span className="text-sm font-semibold">{formatCurrency(item.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
