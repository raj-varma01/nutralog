"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Dashboard } from "@/components/dashboard";
import { LoginScreen } from "@/components/login-screen";
import { OnboardingForm } from "@/components/onboarding-form";

function Authenticated() {
  const { logout } = useAuth();
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });

  if (me.isError) {
    return (
      <main className="mx-auto max-w-md px-5 py-24 text-center">
        <p role="alert" className="text-chilli">{me.error.message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={() => me.refetch()}>Try again</Button>
          <Button variant="outline" onClick={logout}>Sign out</Button>
        </div>
      </main>
    );
  }
  if (!me.data) return <div className="mx-auto mt-24 h-8 w-8 animate-spin rounded-full border-2 border-line border-t-leaf" aria-label="Loading" />;

  if (!me.data.user.isOnboarded || !me.data.target) return <OnboardingForm name={me.data.user.name} />;
  return <Dashboard user={me.data.user} />;
}

export default function Home() {
  const { token, ready } = useAuth();
  if (!ready) return null;
  return token ? <Authenticated /> : <LoginScreen />;
}
