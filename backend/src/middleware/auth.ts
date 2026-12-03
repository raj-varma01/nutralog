import type { NextFunction, Request, Response } from "express";
import { OAuth2Client } from "google-auth-library";
import { env } from "../lib/env.js";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../lib/errors.js";

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw new HttpError(401, "Missing bearer token");

    const ticket = await client
      .verifyIdToken({ idToken: header.slice(7), audience: env.GOOGLE_CLIENT_ID })
      .catch(() => {
        throw new HttpError(401, "Invalid or expired Google token");
      });

    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email) throw new HttpError(401, "Token missing required claims");

    req.user = await prisma.user.upsert({
      where: { googleId: payload.sub },
      update: {},
      create: {
        googleId: payload.sub,
        email: payload.email,
        name: payload.name ?? payload.email.split("@")[0],
      },
    });
    next();
  } catch (err) {
    next(err);
  }
}
