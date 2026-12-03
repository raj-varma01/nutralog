import type { Dashboard } from "@/lib/types";

const ROWS = [
  { key: "protein", label: "Protein", color: "bg-protein", c: "proteinG" },
  { key: "carbs", label: "Carbs", color: "bg-carbs", c: "carbsG" },
  { key: "fats", label: "Fats", color: "bg-fats", c: "fatsG" },
] as const;

export function MacroBars({ data }: { data: Dashboard }) {
  return (
    <div className="space-y-4">
      {ROWS.map((r) => {
        const pct = data.percentages[r.key];
        return (
          <div key={r.key}>
            <div className="mb-1.5 flex items-baseline justify-between text-sm">
              <span className="font-medium">{r.label}</span>
              <span className="text-muted">
                <span className="font-medium text-ink">{Math.round(data.consumed[r.c])}</span> / {data.target[r.c]} g
              </span>
            </div>
            <div
              className="h-2.5 overflow-hidden rounded-full bg-ink/10"
              role="progressbar"
              aria-label={r.label}
              aria-valuenow={Math.min(pct, 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className={`h-full rounded-full ${r.color}`} style={{ width: `${Math.min(pct, 100)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
