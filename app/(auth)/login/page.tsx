"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import { toast } from "sonner";
import type { LoginResponse } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import Link from "next/link";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const token = useAuthStore((s) => s.token);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      const res = await apiFetch<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
        auth: false,
      });
      console.log("res", res);
      setAuth({ token: res.access_token, user: res.user });
      toast.success("Logged in");
      router.replace("/app");
    } catch (e: any) {
      toast.error(e.message || "Login failed");
    }
  };
  console.log("token", token);

  useEffect(() => {
    if (token) router.replace("/app");
  }, [token, router]);

  return (
    <main className="min-h-dvh flex items-center justify-center p-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm space-y-4 bg-white/5 p-6 rounded-lg border"
      >
        <h1 className="text-xl font-semibold">Sign in</h1>
        <div className="space-y-1">
          <label className="text-sm" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            {...register("email")}
            className="w-full rounded-md border bg-transparent px-3 py-2 focus:outline-none"
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>
        <div className="space-y-1">
          <label className="text-sm" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            {...register("password")}
            className="w-full rounded-md border bg-transparent px-3 py-2 focus:outline-none"
          />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>
        <div className="flex flex-col items-center justify-center w-full gap-2">
          <Button disabled={isSubmitting} type="submit" variant={"default"}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
          <Link href="/signup" className="flex items-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{" "}
            </p>{" "}
            <Button variant="ghost" className="underline">Sign up</Button>
          </Link>
        </div>
      </form>
    </main>
  );
}
