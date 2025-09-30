"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AppHome() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/app/new");
  }, [router]);
  return null;
}
