import express from "express";
import cors from "cors";
import { env } from "./lib/env.js";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/error.js";
import usersRouter from "./routes/users.js";
import logsRouter from "./routes/logs.js";
import dashboardRouter from "./routes/dashboard.js";

const app = express();
app.use(cors({ origin: env.FRONTEND_ORIGIN }));
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api", requireAuth);
app.use("/api/users", usersRouter);
app.use("/api/logs", logsRouter);
app.use("/api/dashboard", dashboardRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});
app.use(errorHandler);

app.listen(env.PORT, () => console.log(`API listening on :${env.PORT}`));
