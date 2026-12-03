export type Gender = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active";
export type Goal = "bulk" | "cut" | "maintain";

export interface Metrics {
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
}

export interface Targets {
  targetCalories: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatsG: number;
}

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};

const CALORIE_FLOOR: Record<Gender, number> = { male: 1500, female: 1200 };

export function calculateBmr({ gender, weightKg, heightCm, age }: Metrics): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === "male" ? base + 5 : base - 161;
}

export function calculateTargets(m: Metrics): Targets {
  const tdee = calculateBmr(m) * ACTIVITY_FACTOR[m.activityLevel];

  let calories = tdee;
  if (m.goal === "cut") calories = Math.max(tdee - 450, CALORIE_FLOOR[m.gender]);
  else if (m.goal === "bulk") calories = tdee + 300;

  const targetCalories = Math.round(calories);
  const targetProteinG = Math.round(2.0 * m.weightKg);
  const targetFatsG = Math.round((targetCalories * 0.25) / 9);
  const carbCalories = targetCalories - targetProteinG * 4 - targetFatsG * 9;
  const targetCarbsG = Math.max(0, Math.round(carbCalories / 4));

  return { targetCalories, targetProteinG, targetCarbsG, targetFatsG };
}
