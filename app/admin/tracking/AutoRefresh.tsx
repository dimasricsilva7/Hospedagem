"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Re-executa o server component (dados do painel) a cada N segundos.
export default function AutoRefresh({ seconds = 10 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}
