import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { parseDay, DATE_RE } from "../lib/dates.js";
import { HttpError } from "../lib/errors.js";
import { parseMeal, parsedItemSchema } from "../services/ai.js";

const router = Router();

// Step 1: parse free text into editable items. Nothing is saved.
router.post("/parse", async (req, res) => {
  const { text } = z.object({ text: z.string().trim().min(2).max(500) }).parse(req.body);
  const items = await parseMeal(text);
  res.json({ items });
});

// Step 2: save the reviewed/edited items.
const createSchema = z.object({
  logDate: z.string().regex(DATE_RE, "Use YYYY-MM-DD"),
  rawInput: z.string().trim().max(500).default(""),
  items: z.array(parsedItemSchema).min(1).max(30),
});

router.post("/", async (req, res) => {
  const body = createSchema.parse(req.body);
  const logDate = parseDay(body.logDate);

  const logs = await prisma.$transaction(
    body.items.map((item) =>
      prisma.foodLog.create({
        data: { userId: req.user.id, logDate, rawInput: body.rawInput, ...item },
      })
    )
  );
  res.status(201).json({ logs });
});

router.delete("/:id", async (req, res) => {
  const { count } = await prisma.foodLog.deleteMany({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (count === 0) throw new HttpError(404, "Log not found");
  res.status(204).end();
});

export default router;
