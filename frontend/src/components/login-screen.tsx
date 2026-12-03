"use client";

import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/lib/auth";

const SAMPLE = [
  { name: "Roti (2 medium)", kcal: 200, p: 6, c: 40, f: 2 },
  { name: "Dal (1 bowl)", kcal: 170, p: 9, c: 24, f: 4 },
];

export function LoginScreen() {
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-12 px-5 py-12 lg:flex-row lg:items-center lg:gap-20">
      <section className="lg:flex-1">
        <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
          Log meals the way you’d say them.
        </h1>
        <p className="mt-4 max-w-md text-lg text-muted">
          Type what you ate, from home-cooked dal to a burrito. NutraLog estimates the calories and macros, you check the
          numbers, and the day adds up.
        </p>

        <div className="mt-8 max-w-sm">
          {error && <p className="mb-3 text-sm text-chilli">{error}</p>}
          <GoogleLogin
            onSuccess={(res) => {
              if (res.credential) login(res.credential);
              else setError("Google didn’t return a sign-in token. Try again.");
            }}
            onError={() => setError("Google sign-in failed. Check your connection and try again.")}
            shape="pill"
            size="large"
            text="continue_with"
          />
        </div>
      </section>

      <section aria-label="Example of a logged meal" className="w-full max-w-md rounded-3xl bg-surface p-5 shadow-sm ring-1 ring-line">
        <p className="rounded-xl bg-ground px-4 py-3 text-[15px]">2 roti and 1 bowl dal</p>
        <ul className="mt-4 divide-y divide-line">
          {SAMPLE.map((s) => (
            <li key={s.name} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium">{s.name}</p>
                <p className="mt-0.5 text-sm text-muted">
                  <span className="text-protein">P {s.p}g</span> · <span className="text-carbs">C {s.c}g</span> ·{" "}
                  <span className="text-fats">F {s.f}g</span>
                </p>
              </div>
              <p className="font-display text-xl font-semibold">
                {s.kcal} <span className="text-sm font-normal text-muted">kcal</span>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">Estimates you can edit before saving.</p>
      </section>
    </main>
  );
}
