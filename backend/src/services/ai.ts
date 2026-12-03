import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { env } from "../lib/env.js";
import { HttpError } from "../lib/errors.js";

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

export const parsedItemSchema = z.object({
  foodName: z.string().min(1),
  calories: z.number().min(0),
  proteinG: z.number().min(0),
  carbsG: z.number().min(0),
  fatsG: z.number().min(0),
});

export const parsedMealSchema = z.object({
  items: z.array(parsedItemSchema).min(1).max(30),
});

export type ParsedItem = z.infer<typeof parsedItemSchema>;

// Gemini expects a plain JSON Schema without the "$schema" meta key.
const responseJsonSchema: Record<string, unknown> = { ...z.toJSONSchema(parsedMealSchema) };
delete responseJsonSchema.$schema;

const SYSTEM_PROMPT = `You are a nutrition database. The user describes what they ate in plain language.
Split the description into individual food items and estimate nutrition for the quantity stated.
- Support Indian home-cooked foods (roti, chapati, dal, sabzi, paneer, idli, dosa, poha, rice, curd, etc.) as well as global foods.
- Use typical home-cooked portions: 1 medium roti ~ 100 kcal; 1 katori (bowl, ~150 g) cooked dal ~ 150-180 kcal; 1 cup cooked rice ~ 200 kcal.
- If no quantity is given, assume one standard serving and say so in foodName, e.g. "Banana (1 medium)".
- foodName should include the quantity, e.g. "Roti (2 medium)".
- Calories in kcal, macros in grams, rounded to one decimal place.
- Ignore anything that is not food. If the text contains no food, return an empty items array.`;

export async function parseMeal(text: string): Promise<ParsedItem[]> {
  let raw: string | undefined;
  try {
    const res = await ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: text,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.2,
        responseMimeType: "application/json",
        responseJsonSchema,
      },
    });
    raw = res.text;
  } catch (err) {
    console.error("Gemini request failed", err);
    throw new HttpError(502, "The AI service is unavailable. Try again in a moment.");
  }

  let json: unknown;
  try {
    json = JSON.parse(raw ?? "");
  } catch {
    throw new HttpError(502, "The AI returned an unreadable response. Try rephrasing your meal.");
  }

  const result = parsedMealSchema.safeParse(json);
  if (!result.success) {
    throw new HttpError(422, "Couldn't find any food in that description. Try something like '2 roti and 1 bowl dal'.");
  }
  return result.data.items;
}
