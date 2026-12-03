import { Router } from "express";
import { z } from "zod";
import type { DailyTarget } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { addDays, DATE_RE, parseDay, toDayString, todayUTC } from "../lib/dates.js";
import { HttpError } from "../lib/errors.js";

const router = Router();

const dateSchema = z.string().regex(DATE_RE, "Use YYYY-MM-DD");

/** The target in force on a given day: newest one effective by then, else the oldest. */
function targetForDay(targets: DailyTarget[], day: Date): DailyTarget | null {
  const endOfDay = addDays(day, 1);
  const inForce = targets.filter((t) => t.effectiveDate < endOfDay);
  return inForce[0] ?? targets[targets.length - 1] ?? null;
}

const pct = (value: number, target: number) => (target > 0 ? Math.round((value / target) * 100) : 0);
const round1 = (n: number) => Math.round(n * 10) / 10;

router.get("/", async (req, res) => {
  const date = dateSchema.default(toDayString(todayUTC())).parse(req.query.date);
  const day = parseDay(date);

  const [meals, targets] = await Promise.all([
    prisma.foodLog.findMany({
      where: { userId: req.user.id, logDate: { gte: day, lt: addDays(day, 1) } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.dailyTarget.findMany({
      where: { userId: req.user.id },
      orderBy: { effectiveDate: "desc" },
    }),
  ]);

  const target = targetForDay(targets, day);
  if (!target) throw new HttpError(409, "Complete onboarding to set daily targets");

  const consumed = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      proteinG: acc.proteinG + m.proteinG,
      carbsG: acc.carbsG + m.carbsG,
      fatsG: acc.fatsG + m.fatsG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatsG: 0 }
  );

  res.json({
    date,
    target: {
      calories: target.targetCalories,
      proteinG: target.targetProteinG,
      carbsG: target.targetCarbsG,
      fatsG: target.targetFatsG,
    },
    consumed: {
      calories: Math.round(consumed.calories),
      proteinG: round1(consumed.proteinG),
      carbsG: round1(consumed.carbsG),
      fatsG: round1(consumed.fatsG),
    },
    remainingCalories: Math.round(target.targetCalories - consumed.calories),
    percentages: {
      calories: pct(consumed.calories, target.targetCalories),
      protein: pct(consumed.proteinG, target.targetProteinG),
      carbs: pct(consumed.carbsG, target.targetCarbsG),
      fats: pct(consumed.fatsG, target.targetFatsG),
    },
    meals,
  });
});

router.get("/history", async (req, res) => {
  const days = z.coerce.number().int().min(1).max(90).default(7).parse(req.query.days);
  const end = req.query.date ? parseDay(dateSchema.parse(req.query.date)) : todayUTC();
  const start = addDays(end, -(days - 1));

  const [logs, targets] = await Promise.all([
    prisma.foodLog.findMany({
      where: { userId: req.user.id, logDate: { gte: start, lt: addDays(end, 1) } },
      select: { logDate: true, calories: true },
    }),
    prisma.dailyTarget.findMany({
      where: { userId: req.user.id },
      orderBy: { effectiveDate: "desc" },
    }),
  ]);

  const totals = new Map<string, number>();
  for (const l of logs) {
    const key = toDayString(l.logDate);
    totals.set(key, (totals.get(key) ?? 0) + l.calories);
  }

  const history = Array.from({ length: days }, (_, i) => {
    const day = addDays(start, i);
    const key = toDayString(day);
    return {
      date: key,
      calories: Math.round(totals.get(key) ?? 0),
      targetCalories: targetForDay(targets, day)?.targetCalories ?? null,
    };
  });

  res.json({ history });
});

export default router;
