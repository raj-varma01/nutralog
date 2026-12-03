"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LogOut, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toLocalDay } from "@/lib/dates";
import type { User } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { CalorieRing } from "./calorie-ring";
import { DateFilter } from "./date-filter";
import { FoodLogger } from "./food-logger";
import { HistoryChart } from "./history-chart";
import { MacroBars } from "./macro-bars";
import { MealList } from "./meal-list";

export function Dashboard({ user }: { user: User }) {
  const { logout } = useAuth();
  const [date, setDate] = useState(toLocalDay());
  const [logging, setLogging] = useState(false);

  const day = useQuery({ queryKey: ["dashboard", date], queryFn: () => api.dashboard(date) });
  const hist = useQuery({ queryKey: ["history", date], queryFn: () => api.history(date, 7) });

  return (
    <div className="mx-auto max-w-5xl px-5 pb-28 pt-6 lg:pb-12">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-leaf font-display text-sm font-semibold text-white">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <span className="font-display text-lg font-semibold">NutraLog</span>
        </div>
        <Button variant="ghost" size="sm" onClick={logout}>
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </header>

      <div className="mt-6">
        <DateFilter value={date} onChange={setDate} />
      </div>

      {day.isError ? (
        <p role="alert" className="mt-10 rounded-2xl bg-surface p-6 text-chilli ring-1 ring-line">
          {day.error.message}{" "}
          <button className="font-medium underline" onClick={() => day.refetch()}>
            Try again
          </button>
        </p>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <section className="space-y-8 rounded-3xl bg-surface p-6 ring-1 ring-line">
            {day.data ? (
              <>
                <CalorieRing consumed={day.data.consumed.calories} target={day.data.target.calories} />
                <MacroBars data={day.data} />
              </>
            ) : (
              <div className="h-[420px] animate-pulse rounded-2xl bg-ground" aria-busy="true" />
            )}
            <Button className="hidden w-full lg:inline-flex" onClick={() => setLogging(true)}>
              <Plus className="h-4 w-4" /> Log a meal
            </Button>
          </section>

          <div className="space-y-6">
            <section className="rounded-3xl bg-surface p-6 ring-1 ring-line">
              <h2 className="text-xl font-semibold">Meals</h2>
              {day.data ? <MealList meals={day.data.meals} /> : <div className="mt-4 h-24 animate-pulse rounded-2xl bg-ground" />}
            </section>

            <section className="rounded-3xl bg-surface p-6 ring-1 ring-line">
              <h2 className="mb-3 text-xl font-semibold">Last 7 days</h2>
              {hist.data ? (
                <HistoryChart history={hist.data.history} />
              ) : hist.isError ? (
                <p className="text-sm text-chilli">{hist.error.message}</p>
              ) : (
                <div className="h-52 animate-pulse rounded-2xl bg-ground" />
              )}
            </section>
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-ground via-ground/95 to-transparent px-5 pb-5 pt-8 lg:hidden">
        <Button className="w-full shadow-lg" onClick={() => setLogging(true)}>
          <Plus className="h-4 w-4" /> Log a meal
        </Button>
      </div>

      <FoodLogger open={logging} onOpenChange={setLogging} date={date} />
    </div>
  );
}
