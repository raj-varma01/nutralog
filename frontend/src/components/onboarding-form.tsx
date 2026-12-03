"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { OnboardingInput } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ACTIVITY: { value: OnboardingInput["activityLevel"]; label: string; hint: string }[] = [
  { value: "sedentary", label: "Mostly seated", hint: "Desk job, little exercise" },
  { value: "light", label: "Lightly active", hint: "Exercise 1–3 days a week" },
  { value: "moderate", label: "Moderately active", hint: "Exercise 3–5 days a week" },
  { value: "active", label: "Very active", hint: "Hard training 6–7 days a week" },
];

const GOALS: { value: OnboardingInput["goal"]; label: string; hint: string }[] = [
  { value: "cut", label: "Lose fat", hint: "About 450 kcal below maintenance" },
  { value: "maintain", label: "Maintain", hint: "Eat at maintenance" },
  { value: "bulk", label: "Build muscle", hint: "About 300 kcal above maintenance" },
];

function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; hint?: string }[];
  value: T | null;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-xl border px-4 py-3 text-left transition-colors",
            value === o.value ? "border-leaf bg-leaf-soft" : "border-line bg-surface hover:bg-ground"
          )}
        >
          <span className="block font-medium">{o.label}</span>
          {o.hint && <span className="block text-sm text-muted">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

export function OnboardingForm({ name }: { name: string }) {
  const qc = useQueryClient();
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<OnboardingInput["gender"] | null>(null);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [activity, setActivity] = useState<OnboardingInput["activityLevel"] | null>(null);
  const [goal, setGoal] = useState<OnboardingInput["goal"] | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: api.onboard,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const a = Number(age), h = Number(height), w = Number(weight);
    if (!(a >= 13 && a <= 100)) return setFormError("Enter an age between 13 and 100.");
    if (!gender) return setFormError("Choose the option used in the calorie formula.");
    if (!(h >= 100 && h <= 250)) return setFormError("Enter a height between 100 and 250 cm.");
    if (!(w >= 30 && w <= 300)) return setFormError("Enter a weight between 30 and 300 kg.");
    if (!activity) return setFormError("Choose how active you are.");
    if (!goal) return setFormError("Choose a goal.");
    setFormError(null);
    mutation.mutate({ age: Math.round(a), gender, heightCm: h, weightKg: w, activityLevel: activity, goal });
  }

  const error = formError ?? (mutation.error ? mutation.error.message : null);

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Welcome, {name.split(" ")[0]}.</h1>
      <p className="mt-2 text-muted">
        A few details set your daily calorie and macro targets. They’re calculated with the Mifflin-St Jeor
        formula.
      </p>

      <form onSubmit={submit} className="mt-8 space-y-7" noValidate>
        <div className="grid grid-cols-3 gap-3">
          <label className="space-y-1.5 text-sm font-medium">
            Age
            <Input type="number" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} placeholder="28" />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Height (cm)
            <Input type="number" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="172" />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Weight (kg)
            <Input type="number" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="68" />
          </label>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Sex used for the BMR formula</legend>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Sex used for the BMR formula">
            {(["male", "female"] as const).map((g) => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={gender === g}
                onClick={() => setGender(g)}
                className={cn(
                  "h-11 rounded-xl border font-medium capitalize transition-colors",
                  gender === g ? "border-leaf bg-leaf-soft" : "border-line bg-surface hover:bg-ground"
                )}
              >
                {g}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Activity level</legend>
          <Segmented label="Activity level" options={ACTIVITY} value={activity} onChange={setActivity} />
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Goal</legend>
          <Segmented label="Goal" options={GOALS} value={goal} onChange={setGoal} />
        </fieldset>

        {error && (
          <p role="alert" className="text-sm text-chilli">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Calculating…" : "Set my targets"}
        </Button>
      </form>
    </main>
  );
}
