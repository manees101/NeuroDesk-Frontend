"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth";
import { useEffect } from "react";
import Link from "next/link";

const schema = z.object({
  name: z.string().min(2, "Name is too short"),
  email: z.string().email(),
  password: z.string().min(6, "At least 6 characters"),
});

type FormData = z.infer<typeof schema>;

export default function SignupPage() {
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
      const user = await apiFetch<{ id: string; name: string; email: string }>(
        "/auth/signup",
        {
          method: "POST",
          body: JSON.stringify(data),
          auth: false,
        }
      );
      // Immediately login after signup
      const login = await apiFetch<{
        access_token: string;
        user: { id: string; email: string; name?: string };
      }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: data.email, password: data.password }),
        auth: false,
      });
      setAuth({ token: login.access_token, user: login.user });
      toast.success("Welcome to NeuroDesk");
      router.replace("/app");
    } catch (e: any) {
      toast.error(e.message || "Signup failed");
    }
  };

  useEffect(() => {
    if (token) router.replace("/app");
  }, [token, router]);

  return (
    <main className="min-h-dvh flex items-center justify-center p-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm space-y-4 bg-white/5 p-6 rounded-lg border"
      >
        <h1 className="text-xl font-semibold">Create your account</h1>
        <div className="space-y-1">
          <label className="text-sm" htmlFor="name">
            Name
          </label>
          <input
            id="name"
            type="text"
            {...register("name")}
            className="w-full rounded-md border bg-transparent px-3 py-2 focus:outline-none"
          />
          {errors.name && (
            <p className="text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>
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
        <Button disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
        <Link href="/login" className="flex items-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?
          </p>
          <Button variant="ghost" className="underline">
            Sign in
          </Button>
        </Link>
      </form>
    </main>
  );
}
