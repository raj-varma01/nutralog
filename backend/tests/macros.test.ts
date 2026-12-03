import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateTargets } from "../src/services/macros.js";

test("male, moderate, maintain", () => {
  // BMR = 10*80 + 6.25*180 - 5*25 + 5 = 1805 ; TDEE = 1805*1.55 = 2797.75
  const t = calculateTargets({ age: 25, gender: "male", heightCm: 180, weightKg: 80, activityLevel: "moderate", goal: "maintain" });
  assert.equal(t.targetCalories, 2798);
  assert.equal(t.targetProteinG, 160);
  assert.equal(t.targetFatsG, 78); // 2798*0.25/9 = 77.7
  assert.equal(t.targetCarbsG, 364); // (2798 - 640 - 702)/4
});

test("bulk adds 300, cut subtracts 450", () => {
  const base = { age: 25, gender: "male", heightCm: 180, weightKg: 80, activityLevel: "moderate" } as const;
  assert.equal(calculateTargets({ ...base, goal: "bulk" }).targetCalories, 3098);
  assert.equal(calculateTargets({ ...base, goal: "cut" }).targetCalories, 2348);
});

test("cut respects safe floors", () => {
  const small = { age: 60, heightCm: 150, weightKg: 45, activityLevel: "sedentary", goal: "cut" } as const;
  assert.equal(calculateTargets({ ...small, gender: "female" }).targetCalories, 1200);
  assert.equal(calculateTargets({ ...small, gender: "male" }).targetCalories, 1500);
});

test("carbs never go negative", () => {
  const t = calculateTargets({ age: 60, gender: "female", heightCm: 150, weightKg: 130, activityLevel: "sedentary", goal: "cut" });
  assert.ok(t.targetCarbsG >= 0);
});
