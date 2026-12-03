"use client";

import { Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Meal } from "@/lib/types";

export function MealList({ meals }: { meals: Meal[] }) {
  const qc = useQueryClient();
  const del = useMutation({
    mutationFn: api.deleteLog,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["history"] });
    },
  });

  if (meals.length === 0) {
    return <p className="py-6 text-sm text-muted">Nothing logged for this day yet. Add what you ate to get started.</p>;
  }

  return (
    <>
      {del.error && (
        <p role="alert" className="pb-2 text-sm text-chilli">
          {del.error.message}
        </p>
      )}
      <ul className="divide-y divide-line">
        {meals.map((m) => (
          <li key={m.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{m.foodName}</p>
              <p className="mt-0.5 text-sm text-muted">
                <span className="text-protein">P {Math.round(m.proteinG)}g</span> ·{" "}
                <span className="text-carbs">C {Math.round(m.carbsG)}g</span> ·{" "}
                <span className="text-fats">F {Math.round(m.fatsG)}g</span>
              </p>
            </div>
            <p className="font-display text-lg font-semibold">
              {Math.round(m.calories)} <span className="text-xs font-normal text-muted">kcal</span>
            </p>
            <button
              onClick={() => del.mutate(m.id)}
              disabled={del.isPending && del.variables === m.id}
              className="rounded-lg p-2 text-muted hover:bg-ink/5 hover:text-chilli disabled:opacity-40"
              aria-label={`Delete ${m.foodName}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
