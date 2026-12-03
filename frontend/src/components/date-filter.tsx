"use client";

import { formatDay, shiftDay, toLocalDay } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function DateFilter({ value, onChange }: { value: string; onChange: (d: string) => void }) {
  const today = toLocalDay();
  const yesterday = shiftDay(today, -1);
  const custom = value !== today && value !== yesterday;

  const chip = (active: boolean) =>
    cn(
      "h-9 rounded-full px-4 text-sm font-medium transition-colors",
      active ? "bg-ink text-white" : "bg-surface text-muted ring-1 ring-line hover:text-ink"
    );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button className={chip(value === today)} onClick={() => onChange(today)}>
        Today
      </button>
      <button className={chip(value === yesterday)} onClick={() => onChange(yesterday)}>
        Yesterday
      </button>
      <label className={cn(chip(custom), "relative inline-flex cursor-pointer items-center")}>
        {custom ? formatDay(value) : "Pick a date"}
        <input
          type="date"
          value={value}
          max={today}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
          aria-label="Pick a date"
        />
      </label>
    </div>
  );
}
