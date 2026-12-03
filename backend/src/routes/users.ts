import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { calculateTargets } from "../services/macros.js";

const router = Router();

const onboardingSchema = z.object({
  age: z.number().int().min(13).max(100),
  gender: z.enum(["male", "female"]),
  heightCm: z.number().min(100).max(250),
  weightKg: z.number().min(30).max(300),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active"]),
  goal: z.enum(["bulk", "cut", "maintain"]),
});

async function latestTarget(userId: string) {
  return prisma.dailyTarget.findFirst({
    where: { userId },
    orderBy: { effectiveDate: "desc" },
  });
}

router.get("/me", async (req, res) => {
  res.json({ user: req.user, target: await latestTarget(req.user.id) });
});

router.post("/onboarding", async (req, res) => {
  const metrics = onboardingSchema.parse(req.body);
  const targets = calculateTargets(metrics);

  const [user, target] = await prisma.$transaction([
    prisma.user.update({
      where: { id: req.user.id },
      data: { ...metrics, isOnboarded: true },
    }),
    prisma.dailyTarget.create({ data: { userId: req.user.id, ...targets } }),
  ]);

  res.status(201).json({ user, target });
});

export default router;
