"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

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
              <Link href="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link href="/signup">
                <Button>Get started</Button>
              </Link>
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
          <div className="relative h-[280px] md:h-[420px] overflow-hidden">
            <div className="absolute inset-0 rounded-xl border bg-gradient-to-br from-background to-muted shadow-xl" />
            <div className="absolute inset-4 rounded-lg bg-background/40 backdrop-blur border animate-in fade-in zoom-in-50 p-4 flex flex-col">
              {/* Chat bubbles */}
              <div className="flex-1 flex flex-col gap-3 overflow-y-auto">
                {/* Bot message */}
                <div className="flex items-start gap-2 max-w-[85%] self-start">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                      <path d="M12 8V4H8" className="animate-pulse"/>
                      <rect width="16" height="12" x="4" y="8" rx="2" />
                      <path d="M2 14h2" className="animate-pulse" />
                      <path d="M20 14h2" className="animate-pulse" />
                      <path d="M15 13v2" className="animate-pulse" />
                      <path d="M9 13v2" className="animate-pulse" />
                    </svg>
                  </div>
                  <div className="bg-muted/50 rounded-2xl rounded-tl-none px-4 py-2 text-sm">
                    <p>Hello! I&apos;m your AI assistant.</p>
                    <p>How can I help you today?</p>
                  </div>
                </div>

                {/* Typing indicator */}
                <div className="flex items-center gap-1 pl-2 mt-4">
                  <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>

                {/* Floating icons */}
                <div className="absolute bottom-4 right-4 flex flex-col items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-full animate-float" style={{ animationDelay: '0s' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>
                  <div className="p-2 bg-primary/10 rounded-full animate-float" style={{ animationDelay: '1s' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
