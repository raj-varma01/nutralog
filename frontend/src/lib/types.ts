export interface User {
  id: string;
  email: string;
  name: string;
  isOnboarded: boolean;
}

export interface Target {
  targetCalories: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatsG: number;
}

export interface Meal {
  id: string;
  foodName: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  rawInput: string;
}

export interface Dashboard {
  date: string;
  target: { calories: number; proteinG: number; carbsG: number; fatsG: number };
  consumed: { calories: number; proteinG: number; carbsG: number; fatsG: number };
  remainingCalories: number;
  percentages: { calories: number; protein: number; carbs: number; fats: number };
  meals: Meal[];
}

export interface HistoryDay {
  date: string;
  calories: number;
  targetCalories: number | null;
}

export interface ParsedItem {
  foodName: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
}

export interface OnboardingInput {
  age: number;
  gender: "male" | "female";
  heightCm: number;
  weightKg: number;
  activityLevel: "sedentary" | "light" | "moderate" | "active";
  goal: "bulk" | "cut" | "maintain";
}
