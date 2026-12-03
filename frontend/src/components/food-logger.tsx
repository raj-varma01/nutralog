"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Sparkles, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { formatDay } from "@/lib/dates";
import type { ParsedItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

interface Row {
  foodName: string;
  calories: string;
  proteinG: string;
  carbsG: string;
  fatsG: string;
}

const toRow = (i: ParsedItem): Row => ({
  foodName: i.foodName,
  calories: String(Math.round(i.calories)),
  proteinG: String(i.proteinG),
  carbsG: String(i.carbsG),
  fatsG: String(i.fatsG),
});

const num = (s: string) => (Number.isFinite(Number(s)) && s.trim() !== "" ? Math.max(0, Number(s)) : 0);

const FIELDS = [
  { key: "calories", label: "kcal" },
  { key: "proteinG", label: "Protein g" },
  { key: "carbsG", label: "Carbs g" },
  { key: "fatsG", label: "Fats g" },
] as const;

export function FoodLogger({ open, onOpenChange, date }: { open: boolean; onOpenChange: (o: boolean) => void; date: string }) {
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);

  const reset = () => {
    setText("");
    setRows(null);
    parse.reset();
    save.reset();
  };

  const parse = useMutation({
    mutationFn: (t: string) => api.parse(t),
    onSuccess: (res) => setRows(res.items.map(toRow)),
  });

  const save = useMutation({
    mutationFn: (items: ParsedItem[]) => api.saveLogs({ logDate: date, rawInput: text.trim(), items }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["history"] });
      onOpenChange(false);
      reset();
    },
  });

  const update = (i: number, key: keyof Row, value: string) =>
    setRows((r) => r && r.map((row, idx) => (idx === i ? { ...row, [key]: value } : row)));

  const total = rows?.reduce((s, r) => s + num(r.calories), 0) ?? 0;

  function submitRows() {
    if (!rows) return;
    const items = rows
      .filter((r) => r.foodName.trim())
      .map((r) => ({
        foodName: r.foodName.trim(),
        calories: num(r.calories),
        proteinG: num(r.proteinG),
        carbsG: num(r.carbsG),
        fatsG: num(r.fatsG),
      }));
    if (items.length) save.mutate(items);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) reset();
      }}
    >
      <DialogContent>
        <div className="px-6 pb-2 pt-6">
          <DialogTitle className="font-display text-2xl font-semibold">
            {rows ? "Check the numbers" : "What did you eat?"}
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-muted">
            {rows ? `Edit anything that looks off. These will be saved to ${formatDay(date).toLowerCase()}.` : `Saving to ${formatDay(date).toLowerCase()}.`}
          </DialogDescription>
        </div>

        {!rows ? (
          <form
            className="flex flex-col gap-4 overflow-y-auto px-6 pb-6 pt-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim().length >= 2) parse.mutate(text.trim());
            }}
          >
            <textarea
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              maxLength={500}
              placeholder="2 roti and 1 bowl dal, a glass of lassi"
              className="w-full resize-none rounded-xl border border-line bg-ground p-3.5 text-[15px] placeholder:text-muted/60"
            />
            {parse.error && (
              <p role="alert" className="text-sm text-chilli">
                {parse.error.message}
              </p>
            )}
            <Button type="submit" disabled={parse.isPending || text.trim().length < 2}>
              <Sparkles className="h-4 w-4" />
              {parse.isPending ? "Estimating…" : "Estimate nutrition"}
            </Button>
          </form>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <ul className="space-y-3 overflow-y-auto px-6 py-2">
              {rows.map((r, i) => (
                <li key={i} className="rounded-2xl border border-line p-3">
                  <div className="flex items-center gap-2">
                    <input
                      value={r.foodName}
                      onChange={(e) => update(i, "foodName", e.target.value)}
                      aria-label="Food name"
                      className="h-10 min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 font-medium hover:border-line"
                    />
                    <button
                      type="button"
                      onClick={() => setRows((cur) => cur && cur.filter((_, idx) => idx !== i))}
                      className="rounded-lg p-2 text-muted hover:bg-ink/5 hover:text-chilli"
                      aria-label={`Remove ${r.foodName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {FIELDS.map((f) => (
                      <label key={f.key} className="text-xs text-muted">
                        {f.label}
                        <input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          value={r[f.key]}
                          onChange={(e) => update(i, f.key, e.target.value)}
                          className="mt-1 h-10 w-full rounded-lg border border-line bg-ground px-2 text-[15px] text-ink"
                        />
                      </label>
                    ))}
                  </div>
                </li>
              ))}
              {rows.length === 0 && <li className="py-6 text-center text-sm text-muted">All items removed. Go back to try again.</li>}
            </ul>

            <div className="border-t border-line px-6 pb-6 pt-4">
              {save.error && (
                <p role="alert" className="mb-3 text-sm text-chilli">
                  {save.error.message}
                </p>
              )}
              <div className="flex items-center gap-3">
                <Button variant="outline" size="icon" className="h-11 w-11 shrink-0" onClick={() => setRows(null)} aria-label="Back to description">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <Button className="flex-1" onClick={submitRows} disabled={save.isPending || rows.length === 0}>
                  {save.isPending ? "Saving…" : `Save ${rows.length} ${rows.length === 1 ? "item" : "items"} · ${Math.round(total)} kcal`}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
