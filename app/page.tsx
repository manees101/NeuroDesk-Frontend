"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth";
import { ArrowRight } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  return (
    <div className="relative min-h-dvh overflow-hidden">
      {/* Background gradients */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-primary/20 blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-purple-500/20 blur-3xl animate-pulse [animation-delay:400ms]" />
      </div>

      <header className="px-6 py-4 flex items-center justify-between">
        <span className="font-semibold">NeuroDesk</span>
        <div className="flex items-center gap-3">
          {token ? (
            <Button onClick={() => router.push("/app")}>Go To Dashboard</Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => router.push("/login")}>
                Login
              </Button>
              <Button onClick={() => router.push("/login")}>Get started</Button>
            </>
          )}
        </div>
      </header>

      <main className="px-6 md:px-12 lg:px-20">
        <section className="grid lg:grid-cols-2 gap-8 items-center py-10 md:py-20">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
              Your AI workspace for PDF knowledge
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-prose">
              Upload PDFs, search across your personal knowledge base, and chat
              with an AI that cites your sources.
            </p>
            <div className="flex gap-3">
              <Button
                size="lg"
                onClick={() => router.push(token ? "/login" : "/app")}
              >
                Launch app
              </Button>
              {token ? (
                <Button
                  size="lg"
                  onClick={() => router.push("/app")}
                  className="flex gap-2 items-center"
                >
                  Dashboard <ArrowRight />
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => router.push("/login")}
                >
                  Sign in
                </Button>
              )}
            </div>
          </div>
          <div className="relative h-[280px] md:h-[420px]">
            <div className="absolute inset-0 rounded-xl border bg-gradient-to-br from-background to-muted shadow-xl" />
            <div className="absolute inset-4 rounded-lg bg-background/40 backdrop-blur border animate-in fade-in zoom-in-50" />
          </div>
        </section>
      </main>
    </div>
  );
}
